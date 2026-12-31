import { TEAM_AR, POSITION_AR, arabicName } from './ar';

const BASE = 'https://fantasy.premierleague.com/api';
const HEADERS = {
  'User-Agent': 'shifofpl/1.0 (fantasy football stats site)',
  Accept: 'application/json',
};

// Small in-process cache. The bootstrap payload is ~2.5MB, which is larger than
// Next's data cache accepts, so we keep it in memory per server instance and
// refresh it every 60 seconds instead of letting the browser (or every request)
// hit FPL directly.
const memory = new Map();

async function getJson(path, revalidate) {
  const now = Date.now();
  const hit = memory.get(path);
  if (hit && now - hit.at < revalidate * 1000) return hit.data;
  const res = await fetch(`${BASE}${path}`, {
    headers: HEADERS,
    cache: 'no-store',
    // a hung FPL socket must never stall a render or the build
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) {
    if (hit) return hit.data; // keep serving the last good copy on an FPL hiccup
    throw new Error(`FPL API ${path} responded ${res.status}`);
  }
  const data = await res.json();
  memory.set(path, { data, at: now });
  return data;
}

// Everything the site shows comes from the official FPL API, cached on the
// server. The browser never talks to fantasy.premierleague.com directly.
export const getBootstrap = () => getJson('/bootstrap-static/', 60);
export const getFixtures = () => getJson('/fixtures/', 120);
export const getElementSummary = (id) => getJson(`/element-summary/${id}/`, 300);
export const getEntry = (id) => getJson(`/entry/${id}/`, 120);
export const getEntryHistory = (id) => getJson(`/entry/${id}/history/`, 120);
export const getEntryPicks = (id, gw) => getJson(`/entry/${id}/event/${gw}/picks/`, 60);
export const getEventLive = (gw) => getJson(`/event/${gw}/live/`, 60);
export const getLeagueStandings = (leagueId = 314, page = 1) =>
  getJson(`/leagues-classic/${leagueId}/standings/?page_standings=${page}`, 120);

export function teamMeta(team) {
  const ar = TEAM_AR[team.id] || {};
  return {
    id: team.id,
    name: team.name,
    short: team.short_name,
    nameAr: ar.name || team.name,
    shortAr: ar.short || team.short_name,
    code: team.code,
    stadiumAr: ar.stadium || '',
  };
}

export function upcomingFixturesByTeam(fixtures, fromEventId) {
  const map = new Map();
  const upcoming = fixtures
    .filter((f) => !f.finished && f.event && f.event >= fromEventId)
    .sort((a, b) => a.event - b.event || String(a.kickoff_time).localeCompare(String(b.kickoff_time)));
  for (const f of upcoming) {
    for (const side of ['h', 'a']) {
      const teamId = side === 'h' ? f.team_h : f.team_a;
      const opponentId = side === 'h' ? f.team_a : f.team_h;
      const list = map.get(teamId) || [];
      if (list.length < 5) {
        list.push({
          event: f.event,
          opponentId,
          home: side === 'h',
          difficulty: side === 'h' ? f.team_h_difficulty : f.team_a_difficulty,
          kickoff: f.kickoff_time,
        });
      }
      map.set(teamId, list);
    }
  }
  return map;
}

export function buildIndex(bootstrap, fixtures) {
  const teams = new Map(bootstrap.teams.map((t) => [t.id, teamMeta(t)]));
  const types = new Map(bootstrap.element_types.map((t) => [t.id, t.singular_name_short]));
  const current = bootstrap.events.find((e) => e.is_current) || null;
  const next = bootstrap.events.find((e) => e.is_next) || null;
  const fromEvent = next ? next.id : current ? current.id : 1;
  const nextFixtures = upcomingFixturesByTeam(fixtures, fromEvent);

  const players = bootstrap.elements.map((e) => {
    const team = teams.get(e.team);
    const pos = types.get(e.element_type);
    const fx = nextFixtures.get(e.team) || [];
    return {
      id: e.id,
      name: e.web_name,
      fullName: `${e.first_name} ${e.second_name}`.trim(),
      nameAr: arabicName(e),
      teamId: e.team,
      team: team?.name || '',
      teamAr: team?.nameAr || '',
      teamShort: team?.short || '',
      pos,
      posAr: POSITION_AR[pos] || pos,
      price: e.now_cost / 10,
      priceChange: e.cost_change_event / 10,
      priceChangeSeason: e.cost_change_start / 10,
      points: e.total_points,
      eventPoints: e.event_points,
      form: Number(e.form || 0),
      ppg: Number(e.points_per_game || 0),
      minutes: e.minutes,
      goals: e.goals_scored,
      assists: e.assists,
      cleanSheets: e.clean_sheets,
      goalsConceded: e.goals_conceded,
      bonus: e.bonus,
      bps: e.bps,
      ict: Number(e.ict_index || 0),
      xgi: Number(e.expected_goal_involvements || 0),
      epNext: Number(e.ep_next || 0),
      threat: Number(e.threat || 0),
      creativity: Number(e.creativity || 0),
      pricePct: Number(e.price_change_percent || 0),
      dreamteam: !!e.in_dreamteam,
      xgc: Number(e.expected_goals_conceded || 0),
      defcon: e.defensive_contribution || 0,
      selected: Number(e.selected_by_percent || 0),
      transfersIn: e.transfers_in_event,
      transfersOut: e.transfers_out_event,
      status: e.status,
      news: e.news || '',
      chance: e.chance_of_playing_next_round,
      penOrder: e.penalties_order,
      cornersOrder: e.corners_and_indirect_freekicks_order,
      freekickOrder: e.direct_freekicks_order,
      photo: e.photo,
      photoUrl: `/api/photo/${e.code}?size=250&v=3`,
      code: e.code,
      fixtures: fx.map((f) => ({
        ...f,
        opponentAr: teams.get(f.opponentId)?.shortAr || '',
        opponentShort: teams.get(f.opponentId)?.short || '',
      })),
    };
  });

  return {
    players,
    teams: [...teams.values()],
    current,
    next,
    totalPlayers: bootstrap.total_players,
    season: bootstrap.season_name || '',
    gameweeks: bootstrap.events,
    fixtures,
  };
}

export function formatDeadline(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function formatKickoff(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function price(value) {
  return `£${Number(value).toFixed(1)}m`;
}

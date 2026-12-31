// Everything here is computed from real FPL picks of real managers in Ahmed's
// leagues. FPL does not publish global captaincy or ownership-by-cohort, so we
// never invent those: the cohorts are the leagues we can actually read.
import { getLeagueStandings, getEntryPicks, getEventLive } from './fpl';

const memory = new Map();
const TTL = 30 * 60 * 1000; // the picks of a finished gameweek never change
const PRIVATE_LEAGUE = 2449561; // the 20-manager league Ahmed is in
const EGYPT_LEAGUE = 83; // public league: we read its top 10 as a strong cohort
const MAX_PICKS = 30;

async function pool(items, limit, fn) {
  const out = [];
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const at = i++;
      try {
        out.push(await fn(items[at]));
      } catch {
        // a single manager's picks failing must not take the block down
      }
    }
  });
  await Promise.all(workers);
  return out;
}

async function build(entryId, gw) {
  const [priv, egy] = await Promise.all([
    getLeagueStandings(PRIVATE_LEAGUE, 1).catch(() => null),
    getLeagueStandings(EGYPT_LEAGUE, 1).catch(() => null),
  ]);

  const privRows = (priv?.standings?.results || []).map((r) => r.entry).filter(Boolean);
  const egyRows = (egy?.standings?.results || []).slice(0, 10).map((r) => r.entry).filter(Boolean);

  const cohorts = [
    { key: 'league', label: 'دوريك', count: privRows.length },
    { key: 'egypt', label: 'أول ١٠ في دوري مصر', count: egyRows.length },
  ].filter((c) => c.count > 0);

  const members = [];
  privRows.forEach((id) => members.push({ id, cohort: 'league' }));
  egyRows.forEach((id) => { if (!members.some((m) => m.id === id)) members.push({ id, cohort: 'egypt' }); });

  const targets = members.filter((m) => String(m.id) !== String(entryId)).slice(0, MAX_PICKS);
  const picks = await pool(targets, 6, async (m) => ({
    cohort: m.cohort,
    id: m.id,
    picks: (await getEntryPicks(m.id, gw))?.picks || [],
  }));

  const captainCount = new Map(); // element -> { league, egypt }
  const ownerCount = new Map(); // element -> { league, egypt }
  const clubOwner = new Map(); // teamId -> { league, egypt }
  for (const p of picks) {
    const cap = p.picks.find((x) => x.multiplier >= 2 && x.position <= 11);
    const seen = new Set();
    for (const pick of p.picks) {
      const el = pick.element;
      if (!ownerCount.has(el)) ownerCount.set(el, { league: 0, egypt: 0 });
      if (!seen.has(el)) {
        ownerCount.get(el)[p.cohort] += 1;
        seen.add(el);
      }
    }
    if (cap) {
      if (!captainCount.has(cap.element)) captainCount.set(cap.element, { league: 0, egypt: 0 });
      captainCount.get(cap.element)[p.cohort] += 1;
    }
  }

  return {
    cohorts,
    sizes: {
      league: picks.filter((p) => p.cohort === 'league').length,
      egypt: picks.filter((p) => p.cohort === 'egypt').length,
    },
    captainCount,
    ownerCount,
    picks,
  };
}

export async function getRivals(entryId, gw) {
  const key = `${entryId}:${gw}`;
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  try {
    const data = await build(entryId, gw);
    memory.set(key, { data, at: Date.now() });
    return data;
  } catch {
    if (hit) return hit.data;
    return null;
  }
}

import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, getEntry, getEntryPicks, getEntryHistory, getEventLive, price } from '../../lib/fpl';
import Avatar from '../../components/Avatar';

export const revalidate = 60;

export const metadata = {
  title: 'فريقي',
  description: 'نقاط فريقك في الفانتازي وترتيبك، بالعربي.',
};

const POS_ORDER = [1, 2, 3, 4];
const POS_LABEL = { 1: 'حراسة', 2: 'دفاع', 3: 'وسط', 4: 'هجوم' };
const POS_CODE = { 1: 'GKP', 2: 'DEF', 3: 'MID', 4: 'FWD' };

// A pitch card is ~70px wide: keep the family name when the full name would
// wrap, so every card reads as one line.
const shortName = (nameAr) => {
  const parts = String(nameAr || '').trim().split(' ').filter(Boolean);
  if (parts.length > 1 && parts.join(' ').length > 10) return parts[parts.length - 1];
  return parts.join(' ');
};

const initialsOf = (nameAr) =>
  String(nameAr || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

function PitchPlayer({ p, fixture, benchIndex, benchPos }) {
  const player = p.player;
  if (!player) return null;
  return (
    <div className={`pp${p.is_captain ? ' is-c' : ''}`}>
      <div className="pp-photo">
        <Avatar
          src={player.photoUrl}
          name={player.nameAr}
          className="pp-img"
          initials={initialsOf(player.nameAr)}
        />
        {p.is_captain ? <span className="pp-arm c">C</span> : null}
        {p.is_vice_captain ? <span className="pp-arm v">V</span> : null}
        <span className="pp-pts">{p.points}</span>
      </div>
      <b title={player.nameAr}>{shortName(player.nameAr)}</b>
      {fixture ? (
        <span className={`pp-fx fdr${fixture.difficulty}`}>
          {fixture.opponentShort} ({fixture.home ? 'H' : 'A'})
        </span>
      ) : (
        <span className="pp-fx fdr0">—</span>
      )}
      <span className="pp-xp">xP {player.epNext.toFixed(1)}</span>
      {benchIndex ? (
        <span className="pp-bench">
          {benchIndex} · {benchPos}
        </span>
      ) : null}
    </div>
  );
}

export default async function TeamPage({ searchParams }) {
  const params = await searchParams;
  const raw = String(params?.id || '').replace(/[^0-9]/g, '');
  const id = raw ? Number(raw) : null;

  if (!id) {
    return (
      <div className="wrap">
        <div className="card">
          <div className="card-head">
            <h2>ادخل رقم فريقك</h2>
          </div>
          <p className="muted small" style={{ marginTop: -6 }}>
            رقم الفريق (FPL ID) موجود في صفحة Points على موقع الفانتازي الرسمي، وفي لينك فريقك.
          </p>
          <form className="entry-form" action="/team" method="get">
            <input name="id" inputMode="numeric" placeholder="مثال: 1234567" aria-label="FPL ID" />
            <button className="btn" type="submit">افتح فريقي</button>
          </form>
        </div>
      </div>
    );
  }

  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const gw = idx.current || idx.next;

  let entry = null;
  let picks = null;
  let live = null;
  let history = null;
  try {
    entry = await getEntry(id);
  } catch {
    entry = null;
  }
  if (entry && gw) {
    try {
      history = await getEntryHistory(id);
    } catch {
      history = null;
    }
    try {
      picks = await getEntryPicks(id, gw.id);
      live = await getEventLive(gw.id);
    } catch {
      picks = null;
    }
  }

  const byId = new Map(idx.players.map((p) => [p.id, p]));
  const liveById = new Map((live?.elements || []).map((e) => [e.id, e.stats]));
  const picksList = (picks?.picks || []).map((p) => {
    const player = byId.get(p.element);
    const stats = liveById.get(p.element);
    return { ...p, player, points: stats ? stats.total_points * p.multiplier : 0 };
  });
  const gwPoints = picks?.entry_history?.points ?? picksList.reduce((sum, p) => sum + p.points, 0);
  const starters = picksList.filter((p) => p.position <= 11);
  const bench = picksList.filter((p) => p.position > 11);

  // the fixture each starter plays in the gameweek the points belong to
  const teamsById = new Map(idx.teams.map((t) => [t.id, t]));
  const fixtureFor = (teamId) => {
    const list = (idx.fixtures || []).filter(
      (f) => f.event === gw?.id && (f.team_h === teamId || f.team_a === teamId)
    );
    if (!list.length) return null;
    const f = list[0];
    const home = f.team_h === teamId;
    const oppId = home ? f.team_a : f.team_h;
    return {
      opponentShort: teamsById.get(oppId)?.short || '',
      opponentAr: teamsById.get(oppId)?.nameAr || '',
      home,
      difficulty: home ? f.team_h_difficulty : f.team_a_difficulty,
      kickoff: f.kickoff_time,
    };
  };

  const lines = POS_ORDER.map((pos) => ({
    pos,
    label: POS_LABEL[pos],
    players: starters.filter((p) => p.player?.pos === POS_CODE[pos]),
  })).filter((l) => l.players.length);

  // bench order is FPL's own: positions 12..15, keeper first
  const benchSorted = [...bench].sort((a, b) => a.position - b.position);

  // one transfer idea — تقدير shifofpl
  let suggestion = null;
  if (starters.length && picks?.entry_history) {
    const bank = picks.entry_history.bank / 10;
    const owned = new Set(picksList.map((p) => p.element));
    const weakest = [...starters]
      .filter((p) => p.player)
      .sort((a, b) => (a.player.epNext || 0) - (b.player.epNext || 0))[0];
    if (weakest?.player) {
      const budget = weakest.player.price + bank;
      const best = idx.players
        .filter(
          (p) =>
            p.pos === weakest.player.pos &&
            !owned.has(p.id) &&
            p.status === 'a' &&
            p.price <= budget + 0.001
        )
        .sort((a, b) => b.epNext - a.epNext)[0];
      if (best && best.epNext > weakest.player.epNext + 0.05) {
        suggestion = {
          sell: weakest.player,
          buy: best,
          gain: best.epNext - weakest.player.epNext,
          budget,
        };
      }
    }
  }

  // classic leagues: FPL already returns the entry's own rank and total, so a
  // manager outside the top 50 still gets a real number instead of a dash.
  const leagues = (entry?.leagues?.classic || []).slice(0, 4).map((l) => {
    const phase = (l.active_phases || [])[(l.active_phases || []).length - 1];
    return {
      id: l.id,
      name: l.name,
      rank: l.entry_rank ?? null,
      lastRank: l.entry_last_rank ?? null,
      points: phase?.total ?? entry.summary_overall_points ?? null,
      size: l.rank_count ?? phase?.rank_count ?? null,
      percentile: l.entry_percentile_rank ?? null,
    };
  });

  // live gameweek read: FPL publishes the gameweek average and the highest
  // score, and the entry history carries last week's overall rank.
  const gwRows = (history?.current || []).filter((r) => r.event <= (gw?.id || 0));
  const lastRow = gwRows[gwRows.length - 1] || null;
  const prevRow = gwRows[gwRows.length - 2] || null;
  const gwAverage = gw?.average_entry_score ?? null;
  const gwHighest = gw?.highest_score ?? null;
  const rankDelta =
    lastRow?.overall_rank && prevRow?.overall_rank ? prevRow.overall_rank - lastRow.overall_rank : null;
  const aboveAverage = gwAverage !== null && picks ? gwPoints - gwAverage : null;
  const progressPct =
    gwHighest && picks ? Math.max(2, Math.min(100, Math.round((gwPoints / gwHighest) * 100))) : null;
  const CHIP_AR = { wildcard: 'WC', freehit: 'FH', bboost: 'BB', '3xc': 'TC' };
  const CHIP_NAME = { wildcard: 'الوايلد كارد', freehit: 'الفري هيت', bboost: 'بينش بوست', '3xc': 'تريبل كابتن' };
  const chips = (history?.chips || []).map((c) => ({
    code: CHIP_AR[c.name] || c.name,
    name: CHIP_NAME[c.name] || c.name,
    event: c.event,
  }));

  const bank = picks?.entry_history ? picks.entry_history.bank / 10 : entry?.last_deadline_bank ? entry.last_deadline_bank / 10 : null;
  const value = picks?.entry_history ? picks.entry_history.value / 10 : entry?.last_deadline_value ? entry.last_deadline_value / 10 : null;
  const eventRank = entry?.summary_event_rank ?? picks?.entry_history?.rank ?? null;
  const overallRank = entry?.summary_overall_rank ?? null;

  return (
    <div className="wrap">
      {entry ? (
        <div className="team-head">
          <div className="team-id">
            <h2>{entry.name}</h2>
            <span className="muted small">
              {entry.player_first_name} {entry.player_last_name} · FPL ID {id}
            </span>
          </div>
          <div className="team-stats">
            <span><i>الجولة</i><b>{gw?.id ?? '—'}</b></span>
            <span><i>نقاط الجولة</i><b>{picks ? gwPoints : '—'}</b></span>
            <span><i>ترتيب الجولة</i><b>{eventRank ? Number(eventRank).toLocaleString('en-US') : '—'}</b></span>
            <span><i>الترتيب العام</i><b>{overallRank ? Number(overallRank).toLocaleString('en-US') : '—'}</b></span>
            <span><i>البنك</i><b>{bank !== null ? `£${bank.toFixed(1)}m` : '—'}</b></span>
            <span><i>قيمة الفريق</i><b>{value !== null ? `£${value.toFixed(1)}m` : '—'}</b></span>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-head">
            <h2>فريق {id}</h2>
          </div>
          <div className="news-box" style={{ marginBottom: 0 }}>
            الرقم ده مش موجود في الفانتازي الرسمي. اتأكد من الـFPL ID وجرب تاني.
          </div>
        </div>
      )}

      {picks ? (
        <div className="pitch-card">
          <div className="pitch">
            {lines.map((line) => (
              <div className="pitch-line" key={line.pos}>
                <span className="pitch-tag">{line.label}</span>
                {line.players.map((p) => (
                  <PitchPlayer key={p.element} p={p} fixture={p.player ? fixtureFor(p.player.teamId) : null} />
                ))}
              </div>
            ))}
          </div>
          <div className="bench">
            <div className="bench-head">
              <b>الدكة</b>
              <span className="muted small">بالترتيب الرسمي</span>
            </div>
            <div className="bench-row">
              {benchSorted.map((p, i) => (
                <PitchPlayer
                  key={p.element}
                  p={p}
                  fixture={p.player ? fixtureFor(p.player.teamId) : null}
                  benchIndex={i + 1}
                  benchPos={POS_LABEL[p.player?.pos === 'GKP' ? 1 : p.player?.pos === 'DEF' ? 2 : p.player?.pos === 'MID' ? 3 : 4]}
                />
              ))}
            </div>
          </div>
          <p className="muted small pitch-note">
            الألوان على المباراة: أخضر = خصم ساهل، رمادي = متوسط، أحمر = صعب (تقييم FPL الرسمي للجولة {gw?.id}).
            النقاط من الجولة {gw?.id} الرسمية، وxP هو توقع FPL للجولة الجاية.
          </p>
        </div>
      ) : entry ? (
        <div className="empty">مفيش تشكيلة متاحة للجولة دي (يمكن الجولة لسه مابدأتش).</div>
      ) : null}

      {picks && gwAverage !== null ? (
        <div className="live-card">
          <div className="live-top">
            <div className="live-score">
              <b>{gwPoints}</b>
              <span>نقطة في الجولة {gw?.id}</span>
            </div>
            {aboveAverage !== null ? (
              <span className={`live-delta ${aboveAverage >= 0 ? 'up' : 'down'}`}>
                {aboveAverage >= 0 ? '▲' : '▼'} {Math.abs(aboveAverage)} نقطة {aboveAverage >= 0 ? 'فوق' : 'تحت'} متوسط الجولة
              </span>
            ) : null}
          </div>
          {progressPct !== null ? (
            <div className="live-bar">
              <i style={{ width: `${progressPct}%` }} />
              <span className="live-bar-cap">أعلى نقاط في الجولة {gwHighest}</span>
            </div>
          ) : null}
          <div className="live-grid">
            <span><i>متوسط الجولة</i><b>{gwAverage}</b></span>
            <span><i>أعلى نقاط في الجولة</i><b>{gwHighest ?? '—'}</b></span>
            <span><i>ترتيب الجولة</i><b>{eventRank ? Number(eventRank).toLocaleString('en-US') : '—'}</b></span>
            <span>
              <i>الترتيب العام</i>
              <b>
                {overallRank ? Number(overallRank).toLocaleString('en-US') : '—'}
                {rankDelta !== null ? (
                  <em className={rankDelta >= 0 ? 'up' : 'down'}>
                    {rankDelta >= 0 ? '▲' : '▼'} {Math.abs(rankDelta).toLocaleString('en-US')}
                  </em>
                ) : null}
              </b>
            </span>
            {lastRow?.percentile_rank ? (
              <span><i>ترتيبك المئوي</i><b>أعلى {lastRow.percentile_rank}%</b></span>
            ) : null}
            {lastRow?.points_on_bench !== undefined ? (
              <span><i>نقاط على الدكة</i><b>{lastRow.points_on_bench}</b></span>
            ) : null}
            {lastRow?.event_transfers_cost ? (
              <span><i>خصم التحويلات</i><b>-{lastRow.event_transfers_cost}</b></span>
            ) : null}
          </div>
          {chips.length ? (
            <div className="chips-row">
              <span className="chips-label">الشرائح المستخدمة</span>
              {chips.map((c) => (
                <span className="chip-use" key={c.code}>
                  <b>{c.code}</b> {c.name} · ج{c.event}
                </span>
              ))}
            </div>
          ) : null}
          <p className="muted small live-note">
            متوسط الجولة وأعلى نقاط من FPL الرسمي للجولة {gw?.id}. الترتيب العام والتغيّر من سجل فريقك الرسمي.
          </p>
        </div>
      ) : null}

      {suggestion ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>ترشيح ترانسفير واحد</h3>
            <span className="badge neutral">تقدير shifofpl</span>
          </div>
          <div className="swap">
            <div className="swap-side out">
              <span className="swap-tag">بيع</span>
              <Avatar src={suggestion.sell.photoUrl} name={suggestion.sell.nameAr} />
              <div className="who">
                <b>{suggestion.sell.nameAr}</b>
                <span>
                  {suggestion.sell.teamAr} · {price(suggestion.sell.price)} · xP {suggestion.sell.epNext.toFixed(1)}
                </span>
              </div>
            </div>
            <div className="swap-mid">←</div>
            <div className="swap-side in">
              <span className="swap-tag">اشتري</span>
              <Avatar src={suggestion.buy.photoUrl} name={suggestion.buy.nameAr} />
              <div className="who">
                <b>{suggestion.buy.nameAr}</b>
                <span>
                  {suggestion.buy.teamAr} · {price(suggestion.buy.price)} · xP {suggestion.buy.epNext.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
          <p className="muted small" style={{ marginBottom: 0 }}>
            الترشيح مبني على النقاط المتوقعة الرسمية من FPL وميزانيتك (البنك + سعر البيع) — فرق
            <b> +{suggestion.gain.toFixed(1)} xP</b> للجولة الجاية. ده تقدير آلي، مش توصية مؤكدة.
          </p>
        </div>
      ) : null}

      {leagues.length ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>ترتيبك في ليدجاتك</h3>
            <span className="badge neutral">{leagues.length} ليدج</span>
          </div>
          <div className="lg-list">
            {leagues.map((l) => (
              <div className="lg" key={l.id}>
                <b>{l.name}</b>
                <div className="lg-meta">
                  <span>
                    ترتيبك <b>#{l.rank ? Number(l.rank).toLocaleString('en-US') : '—'}</b>
                  </span>
                  <span>
                    نقاطك <b>{l.points ?? '—'}</b>
                  </span>
                  {l.size ? (
                    <span className="muted">من {Number(l.size).toLocaleString('en-US')}</span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

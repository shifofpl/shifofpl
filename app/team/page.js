import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, getEntry, getEntryPicks, getEntryHistory, getEventLive, price } from '../../lib/fpl';
import { getRivals } from '../../lib/rivals';
import Avatar from '../../components/Avatar';
import TeamTabs from '../../components/TeamTabs';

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

const kickoffAr = (iso) => {
  if (!iso) return '';
  const parts = new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    day: 'numeric',
    month: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (t) => parts.find((p) => p.type === t)?.value || '';
  // 24-hour clock, digits only: no am/pm marker means nothing for bidi to flip.
  return `${get('day')}/${get('month')} · ${get('hour')}:${get('minute')}`;
};

const initialsOf = (nameAr) => {
  const words = String(nameAr || '').split(' ').filter(Boolean);
  if (words.length >= 2) return words.slice(0, 2).map((w) => w[0]).join('');
  // A one-word name would otherwise leave a single lonely letter in the circle.
  return (words[0] || '').slice(0, 2);
};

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
    const opp = teamsById.get(oppId);
    return {
      opponentShort: opp?.short || '',
      opponentAr: opp?.nameAr || '',
      opponentCode: opp?.code || null,
      ownCode: teamsById.get(teamId)?.code || null,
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

  // جوائز الجولة — كلها من نقاط الجولة الرسمية، مفيش تقدير
  const rawPts = (p) => liveById.get(p.element)?.total_points ?? 0;
  const mins = (p) => liveById.get(p.element)?.minutes ?? 0;
  const played = starters.filter((p) => p.player && mins(p) > 0);
  const hero = (played.length ? played : starters.filter((p) => p.player)).slice().sort((a, b) => rawPts(b) - rawPts(a))[0] || null;
  const flop = (played.length ? played : starters.filter((p) => p.player)).slice().sort((a, b) => rawPts(a) - rawPts(b))[0] || null;
  const nightmare = benchSorted.filter((p) => p.player).slice().sort((a, b) => rawPts(b) - rawPts(a))[0] || null;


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

  const squadTab = (
    <>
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
          الألوان على المباراة: أخضر = خصم ساهل، ذهبي = متوسط، أحمر = صعب (تقييم FPL الرسمي للجولة {gw?.id}).
          النقاط من الجولة {gw?.id} الرسمية، وxP هو توقع FPL للجولة الجاية.
        </p>
      </div>
      <div className="awards">
        <div className="award hero">
          <span className="award-tag">بطل الجولة</span>
          {hero?.player ? (
            <div className="award-body">
              <Avatar src={hero.player.photoUrl} name={hero.player.nameAr} className="award-img" initials={initialsOf(hero.player.nameAr)} />
              <div>
                <b>{hero.player.nameAr}</b>
                <span className="award-pts">{rawPts(hero)} نقطة</span>
              </div>
            </div>
          ) : (
            <b>—</b>
          )}
        </div>
        <div className="award flop">
          <span className="award-tag">خيبة الجولة</span>
          {flop?.player ? (
            <div className="award-body">
              <Avatar src={flop.player.photoUrl} name={flop.player.nameAr} className="award-img" initials={initialsOf(flop.player.nameAr)} />
              <div>
                <b>{flop.player.nameAr}</b>
                <span className="award-pts">{rawPts(flop)} نقطة</span>
              </div>
            </div>
          ) : (
            <b>—</b>
          )}
        </div>
        <div className="award nightmare">
          <span className="award-tag">كابوس الجولة</span>
          {nightmare?.player ? (
            <div className="award-body">
              <Avatar src={nightmare.player.photoUrl} name={nightmare.player.nameAr} className="award-img" initials={initialsOf(nightmare.player.nameAr)} />
              <div>
                <b>{nightmare.player.nameAr}</b>
                <span className="award-pts">{rawPts(nightmare)} نقطة على الدكة</span>
              </div>
            </div>
          ) : (
            <b>—</b>
          )}
        </div>
      </div>
      <p className="muted small" style={{ margin: '8px 2px 0' }}>
        الجوائز من نقاط الجولة {gw?.id} الرسمية: أعلى وأقل لاعب في الأساسي، وأعلى لاعب سيبته على الدكة.
      </p>
    </>
  );

  const fixturesTab = (
    <div className="card">
      <div className="fx-table">
        <div className="fx-row fx-head">
          <span>اللاعب</span>
          <span>المباراة</span>
          <span>xP</span>
          <span>نقاط</span>
        </div>
        {picksList
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((p) => {
            const fx = p.player ? fixtureFor(p.player.teamId) : null;
            return (
              <div className="fx-row" key={p.element}>
                <b>{p.player ? shortName(p.player.nameAr) : p.element}</b>
                <span className="fx-opp">
                  {fx ? (
                    <>
                      {fx.opponentCode ? (
                        <img className="fx-badge" src={`/api/badge/${fx.opponentCode}`} alt={fx.opponentShort} loading="lazy" />
                      ) : null}
                      <i className={`fdr-dot fdr${fx.difficulty}`} />
                      {fx.opponentShort} ({fx.home ? 'H' : 'A'})
                      {fx.kickoff ? (
                        <span className="fx-ko">
                          <span className="fx-clock ltr">{kickoffAr(fx.kickoff)}</span>
                        </span>
                      ) : null}
                    </>
                  ) : (
                    '—'
                  )}
                </span>
                <span className="fx-xp">xP {p.player ? p.player.epNext.toFixed(1) : '—'}</span>
                <span className="fx-pts">{p.points}</span>
              </div>
            );
          })}
      </div>
      <p className="muted small" style={{ margin: '10px 2px 0' }}>
        (ض) = على أرضك، (خ) = خارج الأرض. الشعار = نادي الخصم. اللون = صعوبة المباراة عند FPL (١–٢ ساهل · ٣ متوسط · ٤–٥ صعب).
      </p>
    </div>
  );

  const leaguesTab = (
    <div className="card">
      <div className="lg-list">
        {leagues.length ? (
          leagues.map((l) => (
            <div className="lg" key={l.id}>
              <b>{l.name}</b>
              <div className="lg-meta">
                <span>
                  ترتيبك <b>#{l.rank ? Number(l.rank).toLocaleString('en-US') : '—'}</b>
                </span>
                <span>
                  نقاطك <b>{l.points ?? '—'}</b>
                </span>
                {l.size ? <span className="muted">من {Number(l.size).toLocaleString('en-US')}</span> : null}
                {l.lastRank ? (
                  <span className={l.rank && l.rank < l.lastRank ? 'muted' : 'muted'}>
                    كان #{Number(l.lastRank).toLocaleString('en-US')}
                  </span>
                ) : null}
              </div>
            </div>
          ))
        ) : (
          <p className="muted small" style={{ margin: 0 }}>مفيش ليدجات كلاسيك على الفريق ده.</p>
        )}
      </div>
    </div>
  );

  const captainNow = picksList.find((p) => p.is_captain) || null;
  const altCaptains = picksList
    .filter((p) => p.player && !p.is_captain && p.position <= 11)
    .map((p) => ({ p, gain: p.points - (captainNow ? captainNow.points / 2 : 0) }))
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3);
  const benchPoints = benchSorted.reduce((sum, p) => sum + (liveById.get(p.element)?.total_points || 0), 0);

  // ---- rivals: captain shares, effective ownership, club impact ----
  // All of it comes from the real picks of the managers in Ahmed's leagues.
  // FPL does not publish captaincy by cohort, so no cohort number is invented.
  const rivals = picks && gw?.id ? await getRivals(id, gw.id).catch(() => null) : null;
  const playerById = new Map(idx.players.map((p) => [p.id, p]));
  const pctOf = (num, den) => (den ? Math.round((num / den) * 100) : null);

  const capBoard = [];
  if (rivals) {
    const seenCap = new Set();
    if (captainNow?.player) {
      capBoard.push({
        el: captainNow.element,
        player: captainNow.player,
        counts: rivals.captainCount.get(captainNow.element) || { league: 0, egypt: 0 },
        mine: true,
        pts: captainNow.points,
      });
      seenCap.add(captainNow.element);
    }
    const ranked = [...rivals.captainCount.entries()]
      .map(([el, counts]) => ({ el, counts, total: (counts.league || 0) + (counts.egypt || 0) }))
      .sort((a, b) => b.total - a.total);
    for (const row of ranked) {
      if (seenCap.has(row.el)) continue;
      const player = playerById.get(row.el);
      if (!player) continue;
      capBoard.push({ el: row.el, player, counts: row.counts, mine: false, pts: liveById.get(row.el)?.total_points ?? 0 });
      seenCap.add(row.el);
      if (capBoard.length >= 4) break;
    }
  }

  const ownedByMe = new Set(picksList.map((p) => p.element));
  const rivalTotal = rivals ? (rivals.sizes.league || 0) + (rivals.sizes.egypt || 0) : 0;
  const threatRows = [];
  if (rivals) {
    for (const [el, counts] of rivals.ownerCount.entries()) {
      if (ownedByMe.has(el)) continue;
      const player = playerById.get(el);
      if (!player) continue;
      const n = (counts.league || 0) + (counts.egypt || 0);
      if (n < 2) continue;
      threatRows.push({ player, n, pct: pctOf(n, rivalTotal), pts: liveById.get(el)?.total_points ?? 0 });
    }
  }
  threatRows.sort((a, b) => b.n - a.n || b.player.epNext - a.player.epNext);
  const threats = threatRows.slice(0, 9);
  const threatLines = ['FWD', 'MID', 'DEF']
    .map((pos) => ({ pos, rows: threats.filter((t) => t.player.pos === pos) }))
    .filter((l) => l.rows.length);

  const clubMap = new Map();
  const rivalSquads = rivals ? rivals.picks.length : 0;
  if (rivals) {
    for (const r of rivals.picks) {
      const clubsInSquad = new Set();
      for (const pick of r.picks) {
        const player = playerById.get(pick.element);
        if (!player) continue;
        const row = clubMap.get(player.teamId) || { teamId: player.teamId, squads: 0, own: 0, pts: 0, mine: 0, minePts: 0 };
        row.own += 1;
        row.pts += liveById.get(pick.element)?.total_points || 0;
        if (!clubsInSquad.has(player.teamId)) {
          clubsInSquad.add(player.teamId);
          row.squads += 1;
        }
        clubMap.set(player.teamId, row);
      }
    }
    for (const p of picksList) {
      if (!p.player) continue;
      const row = clubMap.get(p.player.teamId);
      if (row) {
        row.mine += 1;
        row.minePts += liveById.get(p.element)?.total_points || 0;
      }
    }
  }
  // compare like with like: my points from a club against the average rival
  // squad's points from it, not against the sum across every rival.
  const clubRows = [...clubMap.values()]
    .map((r) => ({
      ...r,
      avg: rivalSquads ? r.pts / rivalSquads : 0,
      delta: rivalSquads ? r.minePts - r.pts / rivalSquads : 0,
    }))
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 8);

  const whatIfTab = (
    <div className="card">
      <div className="whatif">
        {captainNow?.player ? (
          <p className="whatif-line">
            كابتنك كان <b>{captainNow.player.nameAr}</b> وجاب <b>{captainNow.points}</b> نقطة (بالضِعف).
          </p>
        ) : null}
        {altCaptains.length ? (
          <div className="whatif-list">
            <span className="muted small">لو كنت كابتن حد تاني (نفس الجولة):</span>
            {altCaptains.map(({ p, gain }) => (
              <div className="whatif-row" key={p.element}>
                <b>{p.player.nameAr}</b>
                <span className={gain > 0 ? 'gain' : 'loss'}>
                  {gain > 0 ? '+' : ''}
                  {Math.round(gain)} نقطة
                </span>
              </div>
            ))}
          </div>
        ) : null}
        <p className="whatif-line">
          الدكة جابت <b>{benchPoints}</b> نقطة، والكابتن الجاي لوحده.
        </p>
        <p className="muted small" style={{ marginBottom: 0 }}>
          ده حساب مباشر من نقاط الجولة {gw?.id} الرسمية — مفيش توقع فيه.
        </p>
      </div>
    </div>
  );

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
        <TeamTabs
          tabs={[
            { label: 'تشكيلتي', content: squadTab },
            { label: 'تأثير المباريات', content: fixturesTab },
            { label: 'الدوريات', content: leaguesTab },
            { label: 'ماذا لو؟', content: whatIfTab },
          ]}
        />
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
            متوسط الجولة وأعلى نقاط من FPL الرسمي للجولة {gw?.id}. الترتيب العام والتغيّر والترتيب المئوي من سجل فريقك الرسمي.
            «الأمان» و«متوسط أول 10K» مش منشورين في FPL، فمش بنعرضهم.
          </p>
        </div>
      ) : null}

      {rivals && capBoard.length ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>لوحة الكابتن</h3>
            <span className="badge neutral">تقدير shifofpl</span>
          </div>
          <div className="cap-rows">
            {capBoard.map((row) => (
              <div className={`cap-row${row.mine ? ' mine' : ''}`} key={row.el}>
                <Avatar src={row.player.photoUrl} name={row.player.nameAr} className="cap-img" initials={initialsOf(row.player.nameAr)} />
                <div className="cap-who">
                  <b>{row.player.nameAr}</b>
                  <span className="muted small">
                    {row.player.teamAr} · {row.pts} نقطة{row.mine ? ' · كابتنك' : ''}
                  </span>
                </div>
                <div className="cap-bars">
                  {rivals.cohorts.map((c) => {
                    const p = pctOf(row.counts[c.key] || 0, rivals.sizes[c.key] || 0);
                    return (
                      <div className="cap-bar" key={c.key}>
                        <span className="cap-bar-label">{c.label}</span>
                        <i>
                          <em style={{ width: `${p || 0}%` }} />
                        </i>
                        <b>{p === null ? '—' : `${p}%`}</b>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="muted small" style={{ marginBottom: 0 }}>
            النسب محسوبة من تشكيلات فعلية: {rivals.sizes.league || 0} مدير في دوريك
            {rivals.sizes.egypt ? ' + أول ١٠ في دوري مصر' : ''}. FPL مش بينشر نسب الكابتن عالميًا (ولا شرايح Top 10K)، فمش بنحط رقم من عندنا.
          </p>
        </div>
      ) : null}

      {threats.length ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>أخطر اللاعبين ضدك</h3>
            <span className="badge neutral">تقدير shifofpl</span>
          </div>
          <div className="eo-pitch">
            {threatLines.map((line) => (
              <div className="eo-line" key={line.pos}>
                {line.rows.map((t) => (
                  <div className="eo-player" key={t.player.id}>
                    <Avatar src={t.player.photoUrl} name={t.player.nameAr} initials={initialsOf(t.player.nameAr)} />
                    <span className="eo-name" title={t.player.nameAr}>{t.player.nameAr.split(' ').slice(-1)[0]}</span>
                    <span className="eo-pct">{t.pct}%</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="muted small" style={{ margin: '8px 2px 0' }}>
            لاعبين خصومك بيملكوهم وأنت مش عندك. النسبة = قد إيه من {rivalTotal} تشكيلة خصم عندها اللاعب، وممكن تنزل ترتيبك لو جاب نقاط.
          </p>
        </div>
      ) : null}

      {clubRows.length ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>تأثير الأندية</h3>
            <span className="badge neutral">تقدير shifofpl</span>
          </div>
          <div className="club-table">
            <div className="club-row club-head">
              <span>النادي</span>
              <span>خصومك</span>
              <span>معدلهم</span>
              <span>أنت</span>
              <span>الفرق</span>
            </div>
            {clubRows.map((c) => {
              const t = teamsById.get(c.teamId);
              return (
                <div className="club-row" key={c.teamId}>
                  <span className="club-name">
                    {t?.code ? <img src={`/api/badge/${t.code}`} alt="" loading="lazy" /> : null}
                    {t?.nameAr || t?.name || ''}
                  </span>
                  <span>{c.squads}/{rivalSquads}</span>
                  <span>{c.avg.toFixed(1)}</span>
                  <span>{c.minePts}</span>
                  <span className={c.delta >= 0 ? 'gain' : 'loss'}>
                    {c.delta > 0 ? '+' : ''}
                    {c.delta.toFixed(1)}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="muted small" style={{ margin: '8px 2px 0' }}>
            «خصومك» = كام تشكيلة خصم عندها لاعب من النادي (من {rivalSquads}). «متوسطهم» = متوسط نقاط تشكيلة الخصم من النادي في الجولة {gw?.id}. «أنت» = نقاطك من النادي، و«الفرق» = أنت ناقص متوسطهم.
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
    </div>
  );
}

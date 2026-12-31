import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, formatDeadline, formatKickoff, price, getLeagueStandings, getEntryPicks } from '../lib/fpl';
import { injuryAr } from '../lib/ar';
import Countdown from '../components/Countdown';
import Avatar from '../components/Avatar';
import Section from '../components/Section';
import TabCard from '../components/TabCard';
import TeamPicker from '../components/TeamPicker';
import DeadlineStrip from '../components/DeadlineStrip';

export const dynamic = 'force-static';
export const revalidate = 60;

const HERO_IDS = [411, 426, 453];

function DataRow({ p, value, barPct, badge }) {
  return (
    <div className="row">
      <Avatar src={p.photoUrl} name={p.nameAr} />
      <div className="who">
        <b>{p.nameAr}</b>
        <span>
          {p.teamAr} · {p.posAr} · {price(p.price)}
        </span>
      </div>
      <div className="bar">
        <i style={{ width: `${Math.max(4, Math.min(100, barPct))}%` }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <b style={{ fontVariantNumeric: 'tabular-nums' }}>{value}</b>
        {badge}
      </div>
    </div>
  );
}


function XIList({ xi }) {
  const groups = [
    { pos: 'GKP', label: 'حراسة' },
    { pos: 'DEF', label: 'دفاع' },
    { pos: 'MID', label: 'وسط' },
    { pos: 'FWD', label: 'هجوم' },
  ];
  return (
    <div className="xi">
      {groups.map((g) => {
        const line = xi.filter((p) => p.pos === g.pos);
        if (!line.length) return null;
        return (
          <div className="xi-line" key={g.pos}>
            <span className="xi-tag">{g.label}</span>
            <div className="xi-players">
              {line.map((p) => (
                <Link className="xi-player" key={p.id} href={`/players/${p.id}`}>
                  <Avatar src={p.photoUrl} name={p.nameAr} />
                  <b>{p.nameAr}</b>
                  <span>{p.epNext ? `xP ${p.epNext.toFixed(1)}` : '—'}</span>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FixturesList({ fixtures, teams, gw }) {
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const list = fixtures
    .filter((f) => f.event === gw?.id)
    .sort((a, b) => String(a.kickoff_time).localeCompare(String(b.kickoff_time)));
  return (
    <div className="fixtures">
      {list.map((f) => {
        const h = teamById.get(f.team_h);
        const a = teamById.get(f.team_a);
        return (
          <div className="fx-line" key={f.id}>
            <div className="side home">
              <span>{h?.nameAr}</span>
              <span className="team-dot">{h?.short?.slice(0, 3)}</span>
            </div>
            <div className="score">{f.finished ? `${f.team_h_score} - ${f.team_a_score}` : '×'}</div>
            <div className="side away">
              <span className="team-dot">{a?.short?.slice(0, 3)}</span>
              <span>{a?.nameAr}</span>
            </div>
            <div className="when">{formatKickoff(f.kickoff_time)}</div>
          </div>
        );
      })}
    </div>
  );
}

export default async function HomePage() {
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const { players, next, current, teams, season } = idx;
  // gw drives everything that is still ahead (deadline, next fixtures, xP).
  // lastGw drives results: the GW that was actually played and scored.
  const gw = next || current;
  const lastGw = current || gw;

  const byId = new Map(players.map((p) => [p.id, p]));
  const hero = HERO_IDS.map((id) => byId.get(id)).filter(Boolean);

  const topPoints = [...players].sort((a, b) => b.points - a.points);
  const topEp = [...players].sort((a, b) => b.epNext - a.epNext).slice(0, 6);
  const topThreat = [...players].sort((a, b) => b.threat - a.threat).slice(0, 6);
  const topDefcon = [...players].sort((a, b) => b.defcon - a.defcon).slice(0, 6);
  const eventRisers = [...players].filter((p) => p.priceChange > 0).sort((a, b) => b.priceChange - a.priceChange);
  const eventFallers = [...players].filter((p) => p.priceChange < 0).sort((a, b) => a.priceChange - b.priceChange);
  const risers = [...players].filter((p) => p.priceChangeSeason > 0).sort((a, b) => b.priceChangeSeason - a.priceChangeSeason).slice(0, 6);
  const fallers = [...players].filter((p) => p.priceChangeSeason < 0).sort((a, b) => a.priceChangeSeason - b.priceChangeSeason).slice(0, 6);
  const maxMove = Math.max(0.1, ...risers.map((p) => p.priceChangeSeason), ...fallers.map((p) => -p.priceChangeSeason));
  const radarTeams = teams
    .map((t) => ({ t, ep: players.filter((p) => p.teamId === t.id).reduce((sum, p) => sum + Math.max(0, p.epNext || 0), 0) }))
    .sort((a, b) => b.ep - a.ep)
    .slice(0, 4)
    .map((x) => x.t);

  const expectedXI = (teamId) => {
    const squad = players.filter((p) => p.teamId === teamId && p.status !== 'u');
    const take = (pos, n) =>
      squad
        .filter((p) => p.pos === pos)
        .sort((a, b) => (b.epNext || 0) - (a.epNext || 0))
        .slice(0, n);
    return [...take('GKP', 1), ...take('DEF', 4), ...take('MID', 4), ...take('FWD', 2)];
  };

  const xiMap = {};
  teams.forEach((t) => {
    xiMap[t.id] = expectedXI(t.id).map((p) => ({
      id: p.id,
      nameAr: p.nameAr,
      pos: p.pos,
      epNext: p.epNext,
      photoUrl: p.photoUrl,
    }));
  });

  const pressers = players
    .filter(
      (p) =>
        p.news &&
        p.news.length > 6 &&
        ['d', 'i', 's', 'u'].includes(p.status) &&
        (p.chance === null || p.chance === undefined || p.chance > 0)
    )
    .sort((a, b) => b.selected - a.selected)
    .slice(0, 8);

  let coaches = [];
  try {
    const standings = await getLeagueStandings(314, 1);
    const top = (standings?.standings?.results || []).slice(0, 5);
    const coachGw = current?.id || Math.max(1, (gw?.id || 2) - 1);
    const settled = await Promise.allSettled(top.map((e) => getEntryPicks(e.entry, coachGw)));
    coaches = top.map((e, i) => {
      const res = settled[i];
      const data = res.status === 'fulfilled' ? res.value : null;
      const picks = data?.picks || [];
      const captainPick = picks.find((pk) => pk.is_captain);
      const captain = captainPick ? byId.get(captainPick.element) : null;
      const counts = { GKP: 0, DEF: 0, MID: 0, FWD: 0 };
      picks.filter((pk) => pk.multiplier > 0).forEach((pk) => {
        const pl = byId.get(pk.element);
        if (pl && counts[pl.pos] !== undefined) counts[pl.pos] += 1;
      });
      return {
        gw: coachGw,
        entry: e.entry,
        rank: e.rank,
        entryName: e.entry_name,
        playerName: e.player_name,
        overallRank: e.total,
        points: data?.entry_history?.points ?? null,
        captain,
        formation: `${counts.DEF}-${counts.MID}-${counts.FWD}`,
      };
    });
  } catch {
    coaches = [];
  }

  const STATUS_AR = { d: 'مشكوك', i: 'مصاب', s: 'موقوف', u: 'مش متاح' };
  const flagged = players
    .filter(
      (p) =>
        ['d', 'i', 's'].includes(p.status) &&
        (p.chance === null || p.chance === undefined || p.chance > 0) &&
        !/has (joined|departed|left)|permanently|free agent/i.test(p.news || '')
    )
    .sort((a, b) => b.selected - a.selected)
    .slice(0, 8);
  const flaggedCount = players.filter((p) => p.status && p.status !== 'a').length;
  const dreamTeam = players.filter((p) => p.dreamteam);
  const mostIn = [...players].sort((a, b) => b.transfersIn - a.transfersIn).slice(0, 4);
  const mostOwned = [...players].sort((a, b) => b.selected - a.selected).slice(0, 4);

  const newsItems = [
    {
      title: `تشكيلة الجولة ${lastGw?.id} المثالية: ${dreamTeam[0]?.nameAr || topPoints[0]?.nameAr}`,
      text: dreamTeam.length
        ? `${dreamTeam.length} لاعب اختارهم FPL في تشكيلة الجولة ${lastGw?.id}، وأعلى نقاط في الموسم ${topPoints[0]?.nameAr} بـ${topPoints[0]?.points} نقطة.`
        : `أعلى نقاط في الموسم ${topPoints[0]?.nameAr} بـ${topPoints[0]?.points} نقطة.`,
      player: dreamTeam[0] || topPoints[0],
    },
    {
      title: `أسرع لاعب صعودًا: ${(eventRisers[0] || risers[0])?.nameAr}`,
      text: eventRisers[0]
        ? `سعره زاد ${eventRisers[0].priceChange.toFixed(1)}m خلال الجولة — بقى ${price(eventRisers[0].price)}.`
        : `سعره زاد ${(risers[0]?.priceChangeSeason || 0).toFixed(1)}m من بداية الموسم — بقى ${price(risers[0]?.price || 0)}.`,
      player: eventRisers[0] || risers[0],
    },
    {
      title: `أكبر نزول: ${(eventFallers[0] || fallers[0])?.nameAr}`,
      text: eventFallers[0]
        ? `سعره نزل ${Math.abs(eventFallers[0].priceChange).toFixed(1)}m خلال الجولة — بقى ${price(eventFallers[0].price)}.`
        : `سعره نزل ${Math.abs(fallers[0]?.priceChangeSeason || 0).toFixed(1)}m من بداية الموسم — بقى ${price(fallers[0]?.price || 0)}.`,
      player: eventFallers[0] || fallers[0],
    },
    {
      title: `أكتر لاعب داخل الفرق: ${mostIn[0]?.nameAr}`,
      text: `${mostIn[0]?.transfersIn?.toLocaleString('en-US')} نقل داخل الجولة ${lastGw?.id}.`,
      player: mostIn[0],
    },
    {
      title: `أعلى ملكية: ${mostOwned[0]?.nameAr}`,
      text: `${mostOwned[0]?.selected}% من الفرق ملكاه — ${price(mostOwned[0]?.price || 0)}.`,
      player: mostOwned[0],
    },
  ];

  const feature = newsItems[0];
  const quick = newsItems.slice(1);

  return (
    <>
      <DeadlineStrip deadline={gw?.deadline_time} gw={gw?.id} />
      <div className="wrap" style={{ paddingTop: 24 }}>
        <section className="hero">
          <div>
            <span className="hero-badge">⚡ مجاني · بدون إعلانات · داتا FPL الرسمية</span>
            <h1>
              خطط لتبديلاتك <em>قبل الديدلاين</em>
            </h1>
            <p>
              بالعربي، ومن غير ما تلف بين عشر صفحات: {players.length} لاعب بأرقامهم الحقيقية — النقاط، السعر،
              الفورمة، الملكية، وصعوبة المباريات الجاية.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/players">
                جدول اللاعبين
              </Link>
              <Link className="btn ghost" href="/fixtures">
                مباريات الجولة
              </Link>
            </div>
            <div className="countdown">
              <Countdown deadline={gw?.deadline_time} variant="hero" />
            </div>
            <p className="small" style={{ color: 'rgba(255,255,255,.7)', marginTop: 8 }}>
              ديدلاين الجولة {gw?.id}: {formatDeadline(gw?.deadline_time)}
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            {hero.map((p) => (
              <span className="hero-frame" key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/photo/${p.code}?size=250&v=3`} alt="" />
              </span>
            ))}
          </div>
        </section>

        <div className="grid two" style={{ marginTop: 18 }}>
          <div className="card follow-card">
            <h3>📣 تابع shifofpl</h3>
            <p>تنبيه قبل الديدلاين، وأهم أخبار الأسعار والإصابات — أول ما تنزل.</p>
            <div className="follow-actions">
              <a className="btn" href="https://t.me/" target="_blank" rel="noreferrer">
                قناة التليجرام
              </a>
              <Link className="btn ghost" href="/players">
                ابدأ من الجدول
              </Link>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>ادخل برفيقك</h3>
              <span className="badge neutral">FPL ID</span>
            </div>
            <p className="muted small" style={{ marginTop: -6 }}>
              اكتب رقم فريقك (FPL ID) وشوف نقاطك وترتيبك في الجولة.
            </p>
            <form className="entry-form" action="/team" method="get">
              <input name="id" inputMode="numeric" placeholder="مثال: 1234567" aria-label="FPL ID" />
              <button className="btn" type="submit">
                افتح فريقي
              </button>
            </form>
            <p className="muted small" style={{ margin: '10px 0 0' }}>
              رقمك موجود في صفحة «Points» على موقع الفانتازي الرسمي.
            </p>
          </div>
        </div>
      </div>

      <section className="section" id="fixtures">
        <div className="wrap">
          <TabCard
            title={`مباريات الجولة ${gw?.id}`}
            icon="🗓️"
            badge={`الجولة ${gw?.id}`}
            moreHref="/fixtures"
            items={[
              {
                label: 'مباريات الجولة',
                count: fixtures.filter((f) => f.event === gw?.id).length,
                content: <FixturesList fixtures={fixtures} teams={teams} gw={gw} />,
              },
              {
                label: 'جدول الصعوبة (FDR)',
                content: (
                  <div className="empty" style={{ border: 'none', padding: 12 }}>
                    <p className="muted" style={{ margin: '0 0 12px' }}>
                      صعوبة كل مباراة لكل فريق، من ١ (سهل) لـ ٥ (صعب) — أرقام FPL الرسمية.
                    </p>
                    <Link className="btn ghost sm" href="/fixtures">
                      افتح جدول المباريات كامل
                    </Link>
                  </div>
                ),
              },
            ]}
            footer={`ديدلاين الجولة ${gw?.id}: ${formatDeadline(gw?.deadline_time)} — وقت القاهرة`}
          />
        </div>
      </section>

      <section className="section alt" id="news">
        <div className="wrap">
          <TabCard
            title="الأخبار والمقالات"
            icon="📰"
            badge="مولّد آليًا"
            moreHref="/players"
            moreLabel="كل الأرقام"
            items={[
              {
                label: 'الكل',
                content: (
                  <div className="news-grid">
                    <Link className="news-feature" href={`/players/${feature.player?.id}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/photo/${feature.player?.code}?size=250&v=3`} alt="" />
                      <span className="badge up" style={{ position: 'relative', alignSelf: 'flex-start' }}>
                        تشكيلة الجولة
                      </span>
                      <h3>{feature.title}</h3>
                      <p>{feature.text}</p>
                    </Link>
                    <div className="news-list">
                      {quick.map((n) => (
                        <Link className="news-item" key={n.title} href={`/players/${n.player?.id}`}>
                          <Avatar src={n.player?.photoUrl} name={n.player?.nameAr || '؟'} />
                          <div>
                            <b>{n.title}</b>
                            <span>{n.text}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ),
              },
              {
                label: 'مقالات',
                content: (
                  <div className="news-list">
                    {newsItems.slice(0, 3).map((n) => (
                      <Link className="news-item" key={n.title} href={`/players/${n.player?.id}`}>
                        <Avatar src={n.player?.photoUrl} name={n.player?.nameAr || '؟'} />
                        <div>
                          <b>{n.title}</b>
                          <span>{n.text}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ),
              },
              {
                label: 'أخبار سريعة',
                content: (
                  <div className="news-list">
                    {quick.slice(0, 2).map((n) => (
                      <Link className="news-item" key={n.title} href={`/players/${n.player?.id}`}>
                        <Avatar src={n.player?.photoUrl} name={n.player?.nameAr || '؟'} />
                        <div>
                          <b>{n.title}</b>
                          <span>{n.text}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ),
              },
            ]}
            footer="كل الأرقام دي بتتولد آليًا من داتا FPL الرسمية كل دقيقة — مش مكتوبة بإيد حد."
          />
        </div>
      </section>

      <section className="section" id="numbers">
        <div className="wrap">
          <div className="shead">
            <span className="sicon" aria-hidden="true">📊</span>
            <h2>أرقام الجولة والأسعار</h2>
            <span className="sbadge">موسم {season || '2026/27'}</span>
          </div>
          <div className="sbody">
            <div className="grid two">
              <TabCard
                small
                title="البيانات المتوقعة"
                icon="📈"
                items={[
                  {
                    label: 'النقاط المتوقعة',
                    content: (
                      <div className="rows">
                        {topEp.map((p) => (
                          <DataRow key={p.id} p={p} value={p.epNext.toFixed(1)} barPct={(p.epNext / (topEp[0]?.epNext || 1)) * 100} badge={<span className="badge up">xP</span>} />
                        ))}
                      </div>
                    ),
                  },
                  {
                    label: 'تهديد هجومي',
                    content: (
                      <div className="rows">
                        {topThreat.map((p) => (
                          <DataRow key={p.id} p={p} value={p.threat.toFixed(0)} barPct={(p.threat / (topThreat[0]?.threat || 1)) * 100} badge={<span className="badge neutral">THR</span>} />
                        ))}
                      </div>
                    ),
                  },
                  {
                    label: 'ديفينشال',
                    content: (
                      <div className="rows">
                        {topDefcon.map((p) => (
                          <DataRow key={p.id} p={p} value={p.defcon} barPct={(p.defcon / (topDefcon[0]?.defcon || 1)) * 100} badge={<span className="badge neutral">DEF</span>} />
                        ))}
                      </div>
                    ),
                  },
                ]}
                footer="من bootstrap-static الرسمي — نقاط متوقعة، تهديد، ومساهمة دفاعية."
              />

              <TabCard
                small
                title="تغيرات الأسعار"
                icon="💷"
                items={[
                  {
                    label: 'المرتفعين',
                    count: risers.length,
                    content: (
                      <div className="rows">
                        {risers.map((p) => (
                          <DataRow key={p.id} p={p} value={`+${p.priceChangeSeason.toFixed(1)}m`} barPct={(p.priceChangeSeason / maxMove) * 100} badge={<span className="badge up">▲</span>} />
                        ))}
                      </div>
                    ),
                  },
                  {
                    label: 'المنخفضين',
                    count: fallers.length,
                    content: (
                      <div className="rows">
                        {fallers.map((p) => (
                          <DataRow key={p.id} p={p} value={`${p.priceChangeSeason.toFixed(1)}m`} barPct={(Math.abs(p.priceChangeSeason) / maxMove) * 100} badge={<span className="badge down">▼</span>} />
                        ))}
                      </div>
                    ),
                  },
                ]}
                footer="التغيّر الفعلي في سعر اللاعب من بداية الموسم (cost_change_start من FPL) — FPL مابينشرش مؤشر توقع للسعر، وإحنا مش بنحسبه."
              />
            </div>
          </div>
          <div className="sfoot">
            <span>←</span>
            <span>أبرز النسب وحركة السوق الليلة — افتح صفحة اللاعب تشوف تفاصيله.</span>
          </div>
        </div>
      </section>

      <section className="section" id="radar">
        <div className="wrap">
          <div className="shead">
            <span className="sicon" aria-hidden="true">📡</span>
            <h2>رادار ما قبل الديدلاين</h2>
            <span className="sbadge">تقدير shifofpl</span>
          </div>
          <div className="sbody">
            <div className="grid two">
              <div>
                <div className="shead sm">
                  <span className="sicon" aria-hidden="true">🧩</span>
                  <h2>التشكيلات المتوقعة</h2>
                  <span className="sbadge">تقدير shifofpl</span>
                </div>
                <div className="sbody sm">
                  <TeamPicker
                    teams={teams.map((t) => ({ id: t.id, nameAr: t.nameAr }))}
                    xis={xiMap}
                  />
                </div>
                <div className="sfoot sm">
                  <span>←</span>
                  <span>التشكيل محسوب عندنا من دقايق اللاعبين والنقاط المتوقعة — تقدير مش خبر مؤكد.</span>
                </div>
              </div>

              <TabCard
                small
                title="قبل الماتش"
                icon="🗞️"
                items={[
                  {
                    label: 'أخبار اللاعبين',
                    count: pressers.length,
                    content: (
                      <div className="rows">
                        {pressers.map((p) => (
                          <Link className="row" key={p.id} href={`/players/${p.id}`} style={{ gridTemplateColumns: '34px 1fr auto' }}>
                            <Avatar src={p.photoUrl} name={p.nameAr} />
                            <div className="who">
                              <b>{p.nameAr}</b>
                              <span>{p.teamAr} · {injuryAr(p.news)}</span>
                            </div>
                            <span className="badge neutral">{p.chance != null ? `${p.chance}%` : '—'}</span>
                          </Link>
                        ))}
                      </div>
                    ),
                  },
                  {
                    label: 'مؤتمرات المدربين',
                    content: (
                      <div className="note">
                        <b>مفيش مصدر رسمي لمؤتمرات المدربين في API الفانتازي.</b>
                        <p>
                          عشان كده مش بنكتب تصريحات من عندنا. بنعرض بدالها آخر أخبار اللاعبين الرسمية من FPL، واللي
                          بيطلع منها قرار اللعب من عدمه.
                        </p>
                        <p className="muted">
                          التشكيلات المتوقعة في التاب اللي جنب دي محسوبة آليًا من دقايق اللاعبين — تقدير، مش تأكيد.
                        </p>
                      </div>
                    ),
                  },
                ]}
                footer="كل اللي مكتوب هنا مصدره داتا FPL الرسمية أو حسابنا، ومكتوب جنبه أنه تقدير."
              />
            </div>
          </div>
          <div className="sfoot">
            <span>←</span>
            <span>راجع الرادار ده قبل الديدلاين: ديدلاين الجولة {gw?.id} {formatDeadline(gw?.deadline_time)} بتوقيت القاهرة.</span>
          </div>
        </div>
      </section>

      <Section
        className="alt"
        id="injuries"
        title="الإصابات والإنذارات"
        icon="🚑"
        badge={`${flaggedCount} لاعب`}
        moreHref="/players"
        moreLabel="كل اللاعبين"
        footer="الحالة وفرصة اللعب من FPL الرسمي — بتتحدث على السيرفر كل دقيقة."
      >
        <div className="rows">
          {flagged.map((p) => (
            <div className="row" key={p.id} style={{ gridTemplateColumns: '34px 1fr auto' }}>
              <Avatar src={p.photoUrl} name={p.nameAr} />
              <div className="who">
                <b>{p.nameAr}</b>
                <span>
                  {p.teamAr} · {STATUS_AR[p.status] || 'غير متاح'} · {injuryAr(p.news) || 'مفيش تفاصيل'}
                </span>
              </div>
              <span className={`badge ${p.chance !== null && p.chance < 50 ? 'down' : 'neutral'}`}>
                {p.chance !== null && p.chance !== undefined ? `${p.chance}%` : 'غير محدد'}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <section className="section alt" id="coaches">
        <div className="wrap">
          <div className="shead">
            <span className="sicon" aria-hidden="true">👔</span>
            <h2>تشكيلات المدربين</h2>
            <span className="sbadge">{coaches.length} مدرب حقيقي</span>
          </div>
          <div className="sbody">
            <div className="rows">
              {coaches.map((c) => (
                <div className="row coach" key={c.entry}>
                  <span className="rank">{c.rank}</span>
                  <div className="who">
                    <b>{c.entryName}</b>
                    <span>
                      {c.playerName} · ترتيبه العام {c.overallRank ? Number(c.overallRank).toLocaleString('ar-EG') : '—'}
                    </span>
                  </div>
                  <span className="chip">{c.formation}</span>
                  <div className="who" style={{ minWidth: 90 }}>
                    <b>{c.captain ? c.captain.nameAr : '—'}</b>
                    <span>الكابتن</span>
                  </div>
                  <b style={{ fontVariantNumeric: 'tabular-nums' }}>{c.points ?? '—'}</b>
                </div>
              ))}
              {!coaches.length ? (
                <div className="empty">
                  <p className="muted">مش قادرين نجيب تشكيلات المدربين دلوقتي — جرّب تحديث الصفحة بعد شوية.</p>
                </div>
              ) : null}
            </div>
          </div>
          <div className="sfoot">
            <span>←</span>
            <span>مدربين حقيقيين من الترتيب العام لـFPL وتشكيلتهم الفعلية في الجولة {coaches[0]?.gw || gw?.id} — مفيش أسماء محللين وهمية.</span>
          </div>
        </div>
      </section>

      <section className="section" id="studio">
        <div className="wrap">
          <div className="shead">
            <span className="sicon" aria-hidden="true">🎛️</span>
            <h2>ستوديو shifofpl</h2>
            <span className="sbadge">أدوات</span>
          </div>
          <div className="sbody">
            <div className="grid three">
              <Link className="tool" href="/players">
                <b>اختار لاعب</b>
                <span>فلتر بالمكان والسعر والملكية، وشوف الفورمة وآخر ٥ مباريات.</span>
              </Link>
              <Link className="tool" href="/fixtures">
                <b>خطّط للماتشات</b>
                <span>جدول صعوبة المباريات لكل فريق على ٦ جولات.</span>
              </Link>
              <Link className="tool" href="/team">
                <b>افحص فريقك</b>
                <span>حط ID فريقك وتشوف نقاطك وتشكيلتك وترتيبك.</span>
              </Link>
            </div>
          </div>
          <div className="sfoot">
            <span>←</span>
            <span>كل الأدوات دي مجانية ومفتوحة، وبتشتغل على داتا FPL الرسمية.</span>
          </div>
        </div>
      </section>

    </>
  );
}

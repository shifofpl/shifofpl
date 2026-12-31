import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, formatDeadline, formatKickoff, price } from '../lib/fpl';
import Countdown from '../components/Countdown';
import Avatar from '../components/Avatar';
import Section from '../components/Section';
import Tabs from '../components/Tabs';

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
  const { players, next, current, teams } = idx;
  const gw = next || current;

  const byId = new Map(players.map((p) => [p.id, p]));
  const hero = HERO_IDS.map((id) => byId.get(id)).filter(Boolean);

  const topPoints = [...players].sort((a, b) => b.points - a.points);
  const topEp = [...players].sort((a, b) => b.epNext - a.epNext).slice(0, 6);
  const topThreat = [...players].sort((a, b) => b.threat - a.threat).slice(0, 6);
  const topDefcon = [...players].sort((a, b) => b.defcon - a.defcon).slice(0, 6);
  const risers = [...players].filter((p) => p.pricePct > 0).sort((a, b) => b.pricePct - a.pricePct).slice(0, 6);
  const fallers = [...players].filter((p) => p.pricePct < 0).sort((a, b) => a.pricePct - b.pricePct).slice(0, 6);
  const flagged = players
    .filter((p) => p.status && p.status !== 'a')
    .sort((a, b) => (a.chance ?? 100) - (b.chance ?? 100))
    .slice(0, 6);
  const flaggedCount = players.filter((p) => p.status && p.status !== 'a').length;
  const dreamTeam = players.filter((p) => p.dreamteam);
  const mostIn = [...players].sort((a, b) => b.transfersIn - a.transfersIn).slice(0, 4);
  const mostOwned = [...players].sort((a, b) => b.selected - a.selected).slice(0, 4);

  const newsItems = [
    {
      title: `تشكيلة الجولة ${gw?.id} المثالية: ${dreamTeam[0]?.nameAr || topPoints[0]?.nameAr}`,
      text: dreamTeam.length
        ? `${dreamTeam.length} لاعب اختارهم FPL في تشكيلة الجولة، وأعلى نقاط ${topPoints[0]?.nameAr} بـ${topPoints[0]?.points} نقطة.`
        : `أعلى نقاط في الموسم ${topPoints[0]?.nameAr} بـ${topPoints[0]?.points} نقطة.`,
      player: dreamTeam[0] || topPoints[0],
    },
    {
      title: `أسرع لاعب صعودًا: ${risers[0]?.nameAr}`,
      text: `مؤشر تغيّر السعر ${risers[0]?.pricePct?.toFixed(1)}% — السعر ${price(risers[0]?.price || 0)}.`,
      player: risers[0],
    },
    {
      title: `أكبر نزول: ${fallers[0]?.nameAr}`,
      text: `مؤشر تغيّر السعر ${fallers[0]?.pricePct?.toFixed(1)}% — السعر ${price(fallers[0]?.price || 0)}.`,
      player: fallers[0],
    },
    {
      title: `أكتر لاعب داخل الفرق: ${mostIn[0]?.nameAr}`,
      text: `${mostIn[0]?.transfersIn?.toLocaleString('en-US')} نقل داخل الجولة ${gw?.id}.`,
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
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.id} src={`/api/photo/${p.code}?size=250&v=2`} alt="" />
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

      <Section
        id="fixtures"
        title={`مباريات الجولة ${gw?.id}`}
        icon="🗓️"
        badge={`${gw?.id}`}
        moreHref="/fixtures"
        footer={`ديدلاين الجولة ${gw?.id}: ${formatDeadline(gw?.deadline_time)} — وقت القاهرة`}
      >
        <Tabs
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
        />
      </Section>

      <Section
        className="alt"
        id="news"
        title="الأخبار والمقالات"
        icon="📰"
        badge="مولّد آليًا"
        moreHref="/players"
        moreLabel="كل الأرقام"
        footer="كل الأرقام دي بتتولد آليًا من داتا FPL الرسمية كل دقيقة — مش مكتوبة بإيد حد."
      >
        <Tabs
          items={[
            {
              label: 'الكل',
              content: (
                <div className="news-grid">
                  <Link className="news-feature" href={`/players/${feature.player?.id}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/photo/${feature.player?.code}?size=250&v=2`} alt="" />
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
        />
      </Section>

      <Section
        id="numbers"
        title="أرقام الجولة والأسعار"
        icon="📊"
        badge={`الجولة ${gw?.id}`}
        footer="أبرز النسب وحركة السوق الليلة — افتح صفحة اللاعب تشوف تفاصيله."
      >
        <div className="grid two">
          <div>
            <div className="shead sm">
              <span className="sicon" aria-hidden="true">📈</span>
              <h2>البيانات المتوقعة</h2>
              <span className="smore" style={{ fontSize: 12.5 }}>اللاعبون</span>
            </div>
            <div className="sbody sm">
              <Tabs
                items={[
                  {
                    label: 'النقاط المتوقعة',
                    content: (
                      <div className="rows">
                        {topEp.map((p) => (
                          <DataRow
                            key={p.id}
                            p={p}
                            value={p.epNext.toFixed(1)}
                            barPct={(p.epNext / (topEp[0]?.epNext || 1)) * 100}
                            badge={<span className="badge up">xP</span>}
                          />
                        ))}
                      </div>
                    ),
                  },
                  {
                    label: 'تهديد هجومي',
                    content: (
                      <div className="rows">
                        {topThreat.map((p) => (
                          <DataRow
                            key={p.id}
                            p={p}
                            value={p.threat.toFixed(0)}
                            barPct={(p.threat / (topThreat[0]?.threat || 1)) * 100}
                            badge={<span className="badge neutral">THR</span>}
                          />
                        ))}
                      </div>
                    ),
                  },
                  {
                    label: 'ديفينشال',
                    content: (
                      <div className="rows">
                        {topDefcon.map((p) => (
                          <DataRow
                            key={p.id}
                            p={p}
                            value={p.defcon}
                            barPct={(p.defcon / (topDefcon[0]?.defcon || 1)) * 100}
                            badge={<span className="badge neutral">DEF</span>}
                          />
                        ))}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
            <div className="sfoot sm">
              <span>←</span>
              <span>كل الأرقام من bootstrap-static الرسمي — نقاط متوقعة، تهديد، ومساهمة دفاعية.</span>
            </div>
          </div>

          <div>
            <div className="shead sm">
              <span className="sicon" aria-hidden="true">💷</span>
              <h2>تغيرات الأسعار</h2>
              <span className="smore" style={{ fontSize: 12.5 }}>مؤشر FPL</span>
            </div>
            <div className="sbody sm">
              <Tabs
                items={[
                  {
                    label: 'الارتفاعات',
                    count: risers.length,
                    content: (
                      <div className="rows">
                        {risers.map((p) => (
                          <DataRow
                            key={p.id}
                            p={p}
                            value={`${p.pricePct.toFixed(1)}%`}
                            barPct={Math.min(100, p.pricePct)}
                            badge={<span className="badge up">▲</span>}
                          />
                        ))}
                      </div>
                    ),
                  },
                  {
                    label: 'الانخفاضات',
                    count: fallers.length,
                    content: (
                      <div className="rows">
                        {fallers.map((p) => (
                          <DataRow
                            key={p.id}
                            p={p}
                            value={`${p.pricePct.toFixed(1)}%`}
                            barPct={Math.min(100, Math.abs(p.pricePct))}
                            badge={<span className="badge down">▼</span>}
                          />
                        ))}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
            <div className="sfoot sm">
              <span>←</span>
              <span>مؤشر تغيّر السعر من FPL نفسه (مش توقع من عندنا) — فوق ١٠٠ يعني قريب يزيد.</span>
            </div>
          </div>
        </div>
      </Section>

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
                  {p.teamAr} · {p.news || 'مفيش تفاصيل'}
                </span>
              </div>
              <span className={`badge ${p.chance !== null && p.chance < 50 ? 'down' : 'neutral'}`}>
                {p.chance !== null && p.chance !== undefined ? `${p.chance}%` : 'غير محدد'}
              </span>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

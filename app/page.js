import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, formatDeadline, formatKickoff, price } from '../lib/fpl';
import Countdown from '../components/Countdown';
import Avatar from '../components/Avatar';

export const revalidate = 60;

const HERO_IDS = [411, 426, 453];

function FixturesCard({ fixtures, teams, gw }) {
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const list = fixtures
    .filter((f) => f.event === gw?.id)
    .sort((a, b) => String(a.kickoff_time).localeCompare(String(b.kickoff_time)));

  return (
    <div className="card">
      <div className="card-head">
        <h2>مباريات الجولة {gw?.id}</h2>
        <div className="tabs">
          <span className="on">مباريات الجولة</span>
          <Link href="/fixtures">جدول الصعوبة (FDR)</Link>
        </div>
      </div>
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
      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <Link className="btn ghost sm" href="/fixtures">
          عرض كل المباريات
        </Link>
      </div>
    </div>
  );
}

function StatRows({ rows, unit }) {
  return (
    <div>
      {rows.map((r, i) => (
        <div className="stat-row" key={r.id}>
          <span style={{ width: 18, color: 'var(--muted)', fontWeight: 800 }}>{i + 1}</span>
          <Avatar src={r.photoUrl} name={r.nameAr} className="avatar" />
          <div className="who">
            <b>{r.nameAr}</b>
            <span>
              {r.teamAr} · {r.posAr}
            </span>
          </div>
          <div style={{ width: 90 }}>
            <div className="bar">
              <i style={{ width: `${Math.min(100, (r[unit.key] / unit.max) * 100)}%` }} />
            </div>
          </div>
          <div className="num">{unit.format(r)}</div>
        </div>
      ))}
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

  const played = players.filter((p) => p.minutes > 450);
  const topPoints = [...players].sort((a, b) => b.points - a.points).slice(0, 5);
  const topOwned = [...players].sort((a, b) => b.selected - a.selected).slice(0, 5);
  const bestValue = [...played]
    .filter((p) => p.price > 0)
    .sort((a, b) => b.points / b.price - a.points / a.price)
    .slice(0, 5);
  const topForm = [...played].sort((a, b) => b.form - a.form).slice(0, 5);
  const risers = [...players].filter((p) => p.priceChange > 0).sort((a, b) => b.priceChange - a.priceChange).slice(0, 2);
  const fallers = [...players].filter((p) => p.priceChange < 0).sort((a, b) => a.priceChange - b.priceChange).slice(0, 2);

  const flagged = players.filter((p) => p.status && p.status !== 'a').length;

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <span className="hero-badge">⚡ مجاني · بدون إعلانات · داتا FPL الرسمية</span>
          <h1>
            خطط لتبديلاتك <em>قبل الديدلاين</em> — بالعربي
          </h1>
          <p>
            {players.length} لاعب بأرقامهم الحقيقية: النقاط، السعر، الفورمة، الملكية، وصعوبة المباريات الجاية.
            كل حاجة في مكان واحد بدل ما تلف بين عشر صفحات.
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

      <div className="grid two" style={{ marginBottom: 18 }}>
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

      <div style={{ marginBottom: 18 }}>
        <FixturesCard fixtures={fixtures} teams={teams} gw={gw} />
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-head">
          <h2>عرض الكل</h2>
          <Link className="more" href="/players">
            كل اللاعبين ←
          </Link>
        </div>
        <div className="showcase">
          <Link className="feature" href={`/players/${topPoints[0]?.id}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/photo/${topPoints[0]?.code}?size=250&v=2`} alt="" />
            <span className="tag badge up" style={{ alignSelf: 'flex-start' }}>
              هداف الفانتازي
            </span>
            <h4>
              {topPoints[0]?.nameAr} — {topPoints[0]?.points} نقطة
            </h4>
            <p>
              {price(topPoints[0]?.price)} · ملكية {topPoints[0]?.selected}% · {topPoints[0]?.teamAr}
            </p>
          </Link>
          <div className="mini-grid">
            {topForm.slice(0, 4).map((p) => (
              <Link className="mini" key={p.id} href={`/players/${p.id}`}>
                <Avatar src={p.photoUrl} name={p.nameAr} className="avatar" />
                <div>
                  <b>{p.nameAr}</b>
                  <span>
                    فورمة {p.form.toFixed(1)} · {p.teamAr}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid three">
        <div className="card">
          <div className="card-head">
            <h3>أعلى نقاط</h3>
            <span className="badge neutral">{players.length} لاعب</span>
          </div>
          <StatRows rows={topPoints} unit={{ key: 'points', max: topPoints[0]?.points || 1, format: (r) => r.points }} />
        </div>
        <div className="card">
          <div className="card-head">
            <h3>أعلى ملكية</h3>
            <span className="badge up">متملكين</span>
          </div>
          <StatRows rows={topOwned} unit={{ key: 'selected', max: 100, format: (r) => `${r.selected}%` }} />
        </div>
        <div className="card">
          <div className="card-head">
            <h3>أفضل قيمة</h3>
            <span className="badge neutral">نقطة / مليون</span>
          </div>
          <StatRows
            rows={bestValue}
            unit={{ key: 'points', max: bestValue[0]?.points || 1, format: (r) => (r.points / r.price).toFixed(1) }}
          />
        </div>
      </div>

      <div className="grid two" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="card-head">
            <h3>تحرك الأسعار</h3>
            <span className="badge neutral">الجولة {gw?.id}</span>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {[...risers, ...fallers].map((p) => (
              <div className="stat-row" key={p.id} style={{ padding: '8px 0' }}>
                <Avatar src={p.photoUrl} name={p.nameAr} className="avatar" />
                <div className="who">
                  <b>{p.nameAr}</b>
                  <span>
                    {p.teamAr} · {price(p.price)}
                  </span>
                </div>
                <span className={`badge ${p.priceChange > 0 ? 'up' : 'down'}`}>
                  {p.priceChange > 0 ? '▲' : '▼'} £{Math.abs(p.priceChange).toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h3>قبل ما تختار</h3>
            <span className="badge down">{flagged} غايب</span>
          </div>
          <p className="muted small">
            {flagged} لاعب حالتهم مش «متاح» في الفانتازي الرسمي (مصاب أو موقوف أو مشكوك فيه). افتح صفحة اللاعب
            تشوف الخبر وفرصة اللعب.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <Link className="btn ghost sm" href="/players?sort=minutes">
              الأكثر مشاركة
            </Link>
            <Link className="btn ghost sm" href="/players?sort=form">
              أحسن فورمة
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

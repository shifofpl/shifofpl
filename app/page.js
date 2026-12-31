import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, formatDeadline, formatKickoff, price } from '../lib/fpl';
import Countdown from '../components/Countdown';

export const revalidate = 60;

function PlayerRow({ p }) {
  return (
    <tr>
      <td>
        <Link href={`/players/${p.id}`} className="player-cell">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="avatar" src={p.photoUrl} alt="" loading="lazy" />
          <span>
            <span className="ar">{p.nameAr}</span>
            <span className="en">{p.name}</span>
          </span>
        </Link>
      </td>
      <td>{p.teamAr}</td>
      <td>{price(p.price)}</td>
      <td>{p.points}</td>
      <td>{p.form.toFixed(1)}</td>
    </tr>
  );
}

function MiniTable({ title, rows, note, href }) {
  return (
    <div>
      <div className="section-title">
        <h2>{title}</h2>
        <Link href={href || '/players'}>{note || 'كل اللاعبين'}</Link>
      </div>
      <div className="table-wrap">
        <table className="data" style={{ minWidth: 0 }}>
          <thead>
            <tr>
              <th>اللاعب</th>
              <th>الفريق</th>
              <th>السعر</th>
              <th>النقاط</th>
              <th>الفورمة</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <PlayerRow key={p.id} p={p} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function HomePage() {
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const { players, next, current, teams } = idx;

  const played = players.filter((p) => p.minutes > 450);
  const topPoints = [...players].sort((a, b) => b.points - a.points).slice(0, 5);
  const topForm = [...played].sort((a, b) => b.form - a.form).slice(0, 5);
  const topOwned = [...players].sort((a, b) => b.selected - a.selected).slice(0, 5);
  const bestValue = [...played]
    .filter((p) => p.price > 0)
    .sort((a, b) => b.points / b.price - a.points / a.price)
    .slice(0, 5);

  const gw = next || current;
  const gwFixtures = fixtures
    .filter((f) => f.event === (gw?.id || 1))
    .sort((a, b) => String(a.kickoff_time).localeCompare(String(b.kickoff_time)));

  const flagged = players.filter((p) => p.status && p.status !== 'a').length;
  const risers = players.filter((p) => p.priceChange > 0).length;
  const fallers = players.filter((p) => p.priceChange < 0).length;
  const teamById = new Map(teams.map((t) => [t.id, t]));

  return (
    <div className="wrap">
      <section className="hero">
        <div className="hero-card">
          <h1>
            كل أرقام الفانتازي اللي محتاجها، <span style={{ color: 'var(--accent)' }}>بالعربي</span>
          </h1>
          <p className="lead">
            695 لاعب، الأسعار، الفورمة، الملكية، وصعوبة المباريات الجاية. داتا مباشرة من FPL الرسمي
            وبتتحدث على السيرفر، مش أرقام محفوظة من يومها.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn" href="/players">
              جدول اللاعبين
            </Link>
            <Link className="btn ghost" href="/fixtures">
              مباريات الجولة
            </Link>
          </div>
          <div className="grid cards-4" style={{ marginTop: 18 }}>
            <div className="card">
              <h3>لاعبين في الداتا</h3>
              <div className="big">{players.length}</div>
              <div className="sub">من الـAPI الرسمي</div>
            </div>
            <div className="card">
              <h3>غايبين أو مشكوك فيهم</h3>
              <div className="big">{flagged}</div>
              <div className="sub">حالتهم مش «متاح»</div>
            </div>
            <div className="card">
              <h3>أسعار طلعت الجولة دي</h3>
              <div className="big" style={{ color: 'var(--accent)' }}>{risers}</div>
              <div className="sub">لاعب سعره زاد</div>
            </div>
            <div className="card">
              <h3>أسعار نزلت</h3>
              <div className="big" style={{ color: 'var(--bad)' }}>{fallers}</div>
              <div className="sub">لاعب سعره قل</div>
            </div>
          </div>
        </div>

        <div className="hero-card deadline">
          <h2>{gw ? `الجولة ${gw.id}` : 'الجولة الجاية'}</h2>
          {gw?.deadline_time ? (
            <>
              <p className="muted" style={{ margin: 0 }}>
                الديدلاين: {formatDeadline(gw.deadline_time)}
              </p>
              <Countdown deadline={gw.deadline_time} />
              <p className="sub" style={{ marginTop: 6 }}>
                وقت القاهرة. لو باقي أقل من ساعة، حرّك نفسك.
              </p>
            </>
          ) : (
            <p className="muted">مفيش جولة مفتوحة دلوقتي.</p>
          )}
          <ul className="stat-list" style={{ marginTop: 16 }}>
            {gwFixtures.slice(0, 4).map((f) => (
              <li key={f.id}>
                <span>
                  {teamById.get(f.team_h)?.shortAr} × {teamById.get(f.team_a)?.shortAr}
                </span>
                <span className="val muted">{formatKickoff(f.kickoff_time)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="grid cards-2" style={{ marginTop: 6 }}>
        <MiniTable title="أعلى نقاط الموسم" rows={topPoints} />
        <MiniTable title="أحسن فورمة دلوقتي" rows={topForm} note="فلتر الفورمة" href="/players?sort=form" />
        <MiniTable title="أكتر لاعبين متملكين" rows={topOwned} note="فلتر الملكية" href="/players?sort=selected" />
        <MiniTable title="أفضل قيمة (نقطة لكل مليون)" rows={bestValue} note="كل اللاعبين" />
      </div>
    </div>
  );
}

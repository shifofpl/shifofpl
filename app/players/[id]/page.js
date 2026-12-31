import Link from 'next/link';
import { notFound } from 'next/navigation';
import Avatar from '../../../components/Avatar';
import {
  getBootstrap,
  getFixtures,
  getElementSummary,
  buildIndex,
  formatKickoff,
  price,
} from '../../../lib/fpl';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const bootstrap = await getBootstrap();
    const idx = buildIndex(bootstrap, []);
    const p = idx.players.find((x) => String(x.id) === String(id));
    if (!p) return { title: 'لاعب' };
    return {
      title: `${p.nameAr} (${p.name}) — أرقام الفانتازي`,
      description: `${p.nameAr} ${p.teamAr}: السعر ${price(p.price)}، ${p.points} نقطة، ملكية ${p.selected}%. كل أرقامه في الفانتازي بالعربي.`,
    };
  } catch {
    return { title: 'لاعب' };
  }
}

const STATUS_AR = {
  a: 'متاح',
  d: 'مشكوك فيه',
  i: 'مصاب',
  s: 'موقوف',
  u: 'غير متاح',
  n: 'مش جاهز',
};

export default async function PlayerPage({ params }) {
  const { id } = await params;
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const p = idx.players.find((x) => String(x.id) === String(id));
  if (!p) notFound();

  let summary = null;
  try {
    summary = await getElementSummary(p.id);
  } catch {
    summary = null;
  }

  const history = (summary?.history || []).slice(-8).reverse();
  const upcoming = (summary?.fixtures || []).filter((f) => !f.finished_provisional).slice(0, 6);
  const teamById = new Map(idx.teams.map((t) => [t.id, t]));
  const setPieces = [
    p.penOrder ? `ضربات الجزاء: رقم ${p.penOrder}` : null,
    p.cornersOrder ? `الكرات الثابتة: رقم ${p.cornersOrder}` : null,
    p.freekickOrder ? `الفاولات المباشرة: رقم ${p.freekickOrder}` : null,
  ].filter(Boolean);

  return (
    <div className="wrap">
      <div className="player-head">
        <Avatar src={p.photoUrl} name={p.nameAr} size={84} />
        <div style={{ flex: 1, minWidth: 240 }}>
          <h1>{p.nameAr}</h1>
          <div className="en">
            {p.fullName} · {p.name}
          </div>
          <div className="meta-row">
            <span className="meta">{p.teamAr}</span>
            <span className="meta">{p.posAr}</span>
            <span className="meta">
              السعر <b>£{p.price.toFixed(1)}m</b>
            </span>
            <span className="meta">
              النقاط <b>{p.points}</b>
            </span>
            <span className="meta">
              الملكية <b>{p.selected}%</b>
            </span>
            <span className="meta">
              الفورمة <b>{p.form.toFixed(1)}</b>
            </span>
            <span className="meta">{STATUS_AR[p.status] || p.status}</span>
          </div>
        </div>
        <Link className="btn ghost" href="/players">
          رجوع للجدول
        </Link>
      </div>

      {p.news ? (
        <div className="news-box">
          <b>آخر خبر:</b> {p.news}
          {p.chance !== null && p.chance !== undefined ? ` — فرصة اللعب ${p.chance}%` : ''}
        </div>
      ) : null}

      <div className="grid cards-2" style={{ marginTop: 18 }}>
        <div className="card">
          <h3>أرقام الموسم</h3>
          <ul className="stat-list">
            <li>
              <span>الدقائق</span>
              <span className="val">{p.minutes}</span>
            </li>
            <li>
              <span>نقاط لكل مباراة</span>
              <span className="val">{p.ppg.toFixed(1)}</span>
            </li>
            <li>
              <span>أهداف</span>
              <span className="val">{p.goals}</span>
            </li>
            <li>
              <span>أسيست</span>
              <span className="val">{p.assists}</span>
            </li>
            <li>
              <span>كلين شيت</span>
              <span className="val">{p.cleanSheets}</span>
            </li>
            <li>
              <span>بونص</span>
              <span className="val">{p.bonus}</span>
            </li>
            <li>
              <span>BPS</span>
              <span className="val">{p.bps}</span>
            </li>
            <li>
              <span>xGI (مساهمة متوقعة)</span>
              <span className="val">{p.xgi.toFixed(2)}</span>
            </li>
            <li>
              <span>DEFCON</span>
              <span className="val">{p.defcon}</span>
            </li>
            <li>
              <span>داخل/خارج الجولة</span>
              <span className="val">
                {p.transfersIn} / {p.transfersOut}
              </span>
            </li>
          </ul>
          {setPieces.length ? (
            <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>
              {setPieces.join(' · ')}
            </p>
          ) : null}
        </div>

        <div className="card">
          <h3>المباريات الجاية</h3>
          {upcoming.length ? (
            <table className="data" style={{ minWidth: 0, fontSize: 13.5 }}>
              <thead>
                <tr>
                  <th>الجولة</th>
                  <th>الخصم</th>
                  <th>ملعب</th>
                  <th>الصعوبة</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map((f) => {
                  const oppId = f.is_home ? f.team_a : f.team_h;
                  const opp = teamById.get(oppId);
                  return (
                    <tr key={f.id}>
                      <td>{f.event}</td>
                      <td>{opp?.nameAr}</td>
                      <td className="muted">{f.is_home ? 'على أرضه' : 'بره'}</td>
                      <td>
                        {f.difficulty >= 1 && f.difficulty <= 5 ? (
                          <span className={`diff d${f.difficulty}`}>{f.difficulty}</span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="muted">مفيش مباريات قادمة معلنة.</p>
          )}
          <p className="muted" style={{ fontSize: 12.5, marginBottom: 0 }}>
            الصعوبة من 1 (سهل) لـ 5 (صعب) — أرقام FPL الرسمية.
          </p>
        </div>
      </div>

      <div className="section-title">
        <h2>آخر {history.length} جولة</h2>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>الجولة</th>
              <th>الخصم</th>
              <th>الدقائق</th>
              <th>النقاط</th>
              <th>أهداف</th>
              <th>أسيست</th>
              <th>كلين شيت</th>
              <th>بونص</th>
              <th>BPS</th>
              <th>السعر</th>
            </tr>
          </thead>
          <tbody>
            {history.length ? (
              history.map((h) => (
                <tr key={h.fixture}>
                  <td>{h.round}</td>
                  <td>
                    {teamById.get(h.opponent_team)?.shortAr} {h.was_home ? '(أرضه)' : '(بره)'}
                  </td>
                  <td>{h.minutes}</td>
                  <td>
                    <b>{h.total_points}</b>
                  </td>
                  <td>{h.goals_scored}</td>
                  <td>{h.assists}</td>
                  <td>{h.clean_sheets}</td>
                  <td>{h.bonus}</td>
                  <td>{h.bps}</td>
                  <td>£{(h.value / 10).toFixed(1)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="muted">
                  مفيش سجل جولات متاح.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

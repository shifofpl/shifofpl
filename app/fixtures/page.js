import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, formatKickoff, formatDeadline } from '../../lib/fpl';

export const revalidate = 120;

export const metadata = {
  title: 'مباريات الجولة',
  description: 'جدول مباريات البريميرليج جولة بجولة بالعربي، مع صعوبة كل مباراة في الفانتازي.',
};

export default async function FixturesPage({ searchParams }) {
  const params = await searchParams;
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const teamById = new Map(idx.teams.map((t) => [t.id, t]));
  const currentId = idx.current?.id || 1;
  const wanted = Number(params?.gw);
  const gwId = Number.isFinite(wanted) && wanted > 0 ? wanted : currentId;
  const gw = (idx.gameweeks || []).find((e) => e.id === gwId);

  const list = fixtures
    .filter((f) => f.event === gwId)
    .sort((a, b) => String(a.kickoff_time).localeCompare(String(b.kickoff_time)));

  const tabs = [gwId - 1, gwId, gwId + 1].filter((id) => id > 0 && id <= (idx.gameweeks || []).length);

  return (
    <div className="wrap">
      <div className="card">
        <div className="card-head">
          <h2>مباريات الجولة {gwId}</h2>
          <span className="badge neutral">{list.length} مباراة</span>
        </div>

        <div className="seg">
          {tabs.map((id) => (
            <Link key={id} href={`/fixtures?gw=${id}`} className={id === gwId ? 'on' : ''}>
              الجولة {id}
            </Link>
          ))}
        </div>

        {gw ? (
          <p className="muted small" style={{ marginTop: 0, marginBottom: 14 }}>
            الديدلاين: {formatDeadline(gw.deadline_time)} · وقت القاهرة
          </p>
        ) : null}

        <div className="table-wrap">
          <table className="data fixtures-table">
            <thead>
              <tr>
                <th>المباراة</th>
                <th>النتيجة</th>
                <th>الملعب</th>
                <th>الوقت</th>
                <th>الصعوبة (أرضه / بره)</th>
              </tr>
            </thead>
            <tbody>
              {list.map((f) => {
                const h = teamById.get(f.team_h);
                const a = teamById.get(f.team_a);
                return (
                  <tr key={f.id}>
                    <td>
                      <span className="match-cell">
                        <span className="team-dot">{h?.short?.slice(0, 3)}</span>
                        <b>{h?.nameAr}</b>
                        <span className="muted">×</span>
                        <b>{a?.nameAr}</b>
                        <span className="team-dot">{a?.short?.slice(0, 3)}</span>
                      </span>
                    </td>
                    <td>{f.finished ? <b>{f.team_h_score} - {f.team_a_score}</b> : <span className="muted">—</span>}</td>
                    <td className="muted stadium">{h?.stadiumAr}</td>
                    <td className="muted">{formatKickoff(f.kickoff_time)}</td>
                    <td>
                      {f.team_h_difficulty >= 1 && f.team_h_difficulty <= 5 ? (
                        <span className={`diff d${f.team_h_difficulty}`}>{f.team_h_difficulty}</span>
                      ) : <span className="muted">—</span>}{' '}
                      {f.team_a_difficulty >= 1 && f.team_a_difficulty <= 5 ? (
                        <span className={`diff d${f.team_a_difficulty}`}>{f.team_a_difficulty}</span>
                      ) : <span className="muted">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="muted small" style={{ marginBottom: 0 }}>
          الصعوبة من ١ (سهل) لـ ٥ (صعب) — أرقام FPL الرسمية لكل فريق في المباراة.
        </p>
      </div>
    </div>
  );
}

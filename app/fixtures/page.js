import { getBootstrap, getFixtures, buildIndex, formatKickoff, formatDeadline } from '../../lib/fpl';

export const revalidate = 120;

export const metadata = {
  title: 'مباريات الجولة',
  description: 'جدول مباريات البريميرليج جولة بجولة بالعربي، مع صعوبة كل مباراة في الفانتازي.',
};

export default async function FixturesPage() {
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const teamById = new Map(idx.teams.map((t) => [t.id, t]));
  const currentId = idx.current?.id || 1;
  const events = (idx.gameweeks || []).filter((e) => e.id >= currentId && e.id <= currentId + 3);

  return (
    <div className="wrap">
      <div className="section-title">
        <h2>مباريات الجولات الجاية</h2>
        <span className="muted">من الجولة {currentId}</span>
      </div>
      {events.map((ev) => {
        const list = fixtures
          .filter((f) => f.event === ev.id)
          .sort((a, b) => String(a.kickoff_time).localeCompare(String(b.kickoff_time)));
        return (
          <div key={ev.id} style={{ marginBottom: 22 }}>
            <div className="section-title">
              <h2 style={{ fontSize: 17 }}>
                الجولة {ev.id}
                {ev.is_next ? ' — الجاية' : ''}
                {ev.finished ? ' — خلصت' : ''}
              </h2>
              <span className="muted">الديدلاين: {formatDeadline(ev.deadline_time)}</span>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>المباراة</th>
                    <th>النتيجة</th>
                    <th>الملعب</th>
                    <th>الوقت</th>
                    <th>صعوبة (أرضه / بره)</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((f) => {
                    const h = teamById.get(f.team_h);
                    const a = teamById.get(f.team_a);
                    return (
                      <tr key={f.id}>
                        <td>
                          <b>{h?.nameAr}</b> × <b>{a?.nameAr}</b>
                        </td>
                        <td>
                          {f.finished ? (
                            <b>
                              {f.team_h_score} - {f.team_a_score}
                            </b>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td className="muted">{h?.stadiumAr}</td>
                        <td className="muted">{formatKickoff(f.kickoff_time)}</td>
                        <td>
                          <span className={`diff d${f.team_h_difficulty}`}>{f.team_h_difficulty}</span>{' '}
                          <span className={`diff d${f.team_a_difficulty}`}>{f.team_a_difficulty}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

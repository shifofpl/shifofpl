'use client';
import { useState } from 'react';

export default function FixturesBoard({ rounds, currentId, teamById }) {
  const [gwId, setGwId] = useState(currentId);
  const round = rounds[String(gwId)] || { matches: [], deadline: null, total: 0 };
  const tabs = [gwId - 1, gwId, gwId + 1].filter((id) => rounds[String(id)]);

  return (
    <div className="card">
      <div className="card-head">
        <h2>مباريات الجولة {gwId}</h2>
        <span className="badge neutral">{round.total} مباراة</span>
      </div>

      <div className="seg">
        {tabs.map((id) => (
          <button key={id} type="button" className={id === gwId ? 'on' : ''} onClick={() => setGwId(id)}>
            الجولة {id}
          </button>
        ))}
      </div>

      {round.deadline ? (
        <p className="muted small" style={{ marginTop: 0, marginBottom: 14 }}>
          الديدلاين: {round.deadline} · وقت القاهرة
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
            {round.matches.map((f) => {
              const h = teamById[f.h];
              const a = teamById[f.a];
              return (
                <tr key={f.id}>
                  <td>
                    <span className="match-cell">
                      <span className="team-dot">{h?.short}</span>
                      <b>{h?.nameAr}</b>
                      <span className="muted">×</span>
                      <b>{a?.nameAr}</b>
                      <span className="team-dot">{a?.short}</span>
                    </span>
                  </td>
                  <td>{f.finished ? <b>{f.hs} - {f.as}</b> : <span className="muted">—</span>}</td>
                  <td className="muted stadium">{h?.stadiumAr}</td>
                  <td className="muted">{f.kickoff}</td>
                  <td>
                    {f.hd >= 1 && f.hd <= 5 ? <span className={`diff d${f.hd}`}>{f.hd}</span> : <span className="muted">—</span>}{' '}
                    {f.ad >= 1 && f.ad <= 5 ? <span className={`diff d${f.ad}`}>{f.ad}</span> : <span className="muted">—</span>}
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
  );
}

import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, getEntry, getEntryPicks, getEventLive, price } from '../../lib/fpl';
import Avatar from '../../components/Avatar';

export const revalidate = 60;

export const metadata = {
  title: 'فريقي',
  description: 'نقاط فريقك في الفانتازي وترتيبك، بالعربي.',
};

function PlayerCard({ p }) {
  return (
    <div className={`pcard${p.is_captain ? ' captain' : ''}`}>
      <Avatar src={p.player?.photoUrl} name={p.player?.nameAr || '؟'} className="avatar" />
      <div className="pcard-body">
        <b>
          {p.player?.nameAr || p.element}
          {p.is_captain ? <span className="cap-badge">C</span> : null}
          {p.is_vice_captain ? <span className="cap-badge vice">V</span> : null}
        </b>
        <span>
          {p.player?.teamAr} · {p.player?.posAr}
        </span>
      </div>
      <span className="pcard-points">{p.points}</span>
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
  try {
    entry = await getEntry(id);
  } catch {
    entry = null;
  }
  if (entry && gw) {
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
  const gwPoints = picksList.reduce((sum, p) => sum + p.points, 0);
  const starters = picksList.filter((p) => p.position <= 11);
  const bench = picksList.filter((p) => p.position > 11);

  return (
    <div className="wrap">
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-head">
          <h2>{entry ? entry.name : `فريق ${id}`}</h2>
          <span className="badge neutral">FPL ID {id}</span>
        </div>
        {entry ? (
          <>
            <p className="muted small" style={{ marginTop: -10 }}>
              {entry.player_first_name} {entry.player_last_name}
            </p>
            <div className="meta-row">
              <span className="meta">الجولة <b>{gw?.id}</b></span>
              <span className="meta">نقاط الجولة <b>{picks ? gwPoints : '—'}</b></span>
              <span className="meta">الترتيب العام <b>{entry.summary_overall_rank?.toLocaleString('en-US')}</b></span>
              <span className="meta">إجمالي النقاط <b>{entry.summary_overall_points}</b></span>
              {picks?.entry_history ? (
                <>
                  <span className="meta">البنك <b>£{(picks.entry_history.bank / 10).toFixed(1)}m</b></span>
                  <span className="meta">قيمة الفريق <b>£{(picks.entry_history.value / 10).toFixed(1)}m</b></span>
                </>
              ) : null}
            </div>
          </>
        ) : (
          <div className="news-box" style={{ marginBottom: 0 }}>
            الرقم ده مش موجود في الفانتازي الرسمي. اتأكد من الـFPL ID وجرب تاني.
          </div>
        )}
      </div>

      {picks ? (
        <div className="stack">
          <div className="card">
            <div className="card-head">
              <h3>التشكيلة الأساسية</h3>
              <span className="badge up">{gwPoints} نقطة</span>
            </div>
            <div className="pcard-grid">
              {starters.map((p) => (
                <PlayerCard key={p.element} p={p} />
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>الدكة</h3>
              <span className="badge neutral">{bench.length} لاعبين</span>
            </div>
            <div className="pcard-grid">
              {bench.map((p) => (
                <PlayerCard key={p.element} p={p} />
              ))}
            </div>
          </div>
        </div>
      ) : entry ? (
        <div className="empty">مفيش تشكيلة متاحة للجولة دي (يمكن الجولة لسه مابدأتش).</div>
      ) : null}
    </div>
  );
}

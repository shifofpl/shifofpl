import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, getEntry, getEntryPicks, getEventLive, price } from '../../lib/fpl';
import Avatar from '../../components/Avatar';

export const revalidate = 60;

export const metadata = {
  title: 'فريقي',
  description: 'نقاط فريقك في الفانتازي وترتيبك، بالعربي.',
};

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
            <button className="btn" type="submit">
              افتح فريقي
            </button>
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
  let error = '';
  try {
    entry = await getEntry(id);
  } catch {
    error = 'الرقم ده مش موجود في الفانتازي الرسمي. اتأكد من الـFPL ID.';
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
    return {
      ...p,
      player,
      points: stats ? stats.total_points * p.multiplier : 0,
      rawPoints: stats ? stats.total_points : 0,
    };
  });
  const gwPoints = picksList.reduce((sum, p) => sum + p.points, 0);
  const starters = picksList.filter((p) => p.position <= 11);
  const bench = picksList.filter((p) => p.position > 11);

  return (
    <div className="wrap">
      <div className="player-head" style={{ marginBottom: 18 }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <h1>{entry ? entry.name : `فريق ${id}`}</h1>
          <div className="en">
            {entry ? `${entry.player_first_name} ${entry.player_last_name}` : ''} · FPL ID {id}
          </div>
          {entry ? (
            <div className="meta-row">
              <span className="meta">
                الجولة <b>{gw?.id}</b>
              </span>
              <span className="meta">
                نقاط الجولة <b>{picks ? gwPoints : '—'}</b>
              </span>
              <span className="meta">
                الترتيب العام <b>{entry.summary_overall_rank?.toLocaleString('en-US')}</b>
              </span>
              <span className="meta">
                إجمالي النقاط <b>{entry.summary_overall_points}</b>
              </span>
            </div>
          ) : null}
        </div>
        <Link className="btn ghost" href="/players">
          جدول اللاعبين
        </Link>
      </div>

      {error ? <div className="news-box">{error}</div> : null}

      {picks ? (
        <div className="grid two">
          <div className="card">
            <div className="card-head">
              <h3>التشكيلة الأساسية</h3>
              <span className="badge up">{gwPoints} نقطة</span>
            </div>
            <div className="stat-list">
              {starters.map((p) => (
                <li key={p.element} style={{ alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <Avatar src={p.player?.photoUrl} name={p.player?.nameAr || '؟'} className="avatar" />
                    <span>
                      <b>{p.player?.nameAr || p.element}</b>
                      <span className="muted small" style={{ display: 'block', lineHeight: 1.1 }}>
                        {p.player?.teamAr} · {p.player?.posAr}
                        {p.is_captain ? ' · كابتن' : ''}
                        {p.is_vice_captain ? ' · نائب' : ''}
                      </span>
                    </span>
                  </span>
                  <span className="val">
                    {p.points}
                    {p.multiplier > 1 ? <span className="badge up" style={{ marginInlineStart: 6 }}>×{p.multiplier}</span> : null}
                  </span>
                </li>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>الدكة</h3>
              <span className="badge neutral">{bench.length} لاعبين</span>
            </div>
            <div className="stat-list">
              {bench.map((p) => (
                <li key={p.element} style={{ alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <Avatar src={p.player?.photoUrl} name={p.player?.nameAr || '؟'} className="avatar" />
                    <span>
                      <b>{p.player?.nameAr || p.element}</b>
                      <span className="muted small" style={{ display: 'block', lineHeight: 1.1 }}>
                        {p.player?.teamAr} · {price(p.player?.price || 0)}
                      </span>
                    </span>
                  </span>
                  <span className="val">{p.points}</span>
                </li>
              ))}
            </div>
            {picks.entry_history ? (
              <p className="muted small" style={{ marginTop: 12 }}>
                البنك: £{(picks.entry_history.bank / 10).toFixed(1)}m · قيمة الفريق: £
                {(picks.entry_history.value / 10).toFixed(1)}m
              </p>
            ) : null}
          </div>
        </div>
      ) : entry ? (
        <div className="empty">مفيش تشكيلة متاحة للجولة دي (يمكن الجولة لسه مابدأتش).</div>
      ) : null}
    </div>
  );
}

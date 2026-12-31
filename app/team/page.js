import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, getEntry, getEntryPicks, getEventLive, price, getLeagueStandings } from '../../lib/fpl';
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

  // ترشيح ترانسفير واحد — تقدير shifofpl (مش توصية رسمية)
  let suggestion = null;
  if (starters.length && picks?.entry_history) {
    const bank = picks.entry_history.bank / 10;
    const owned = new Set(picksList.map((p) => p.element));
    const weakest = [...starters]
      .filter((p) => p.player)
      .sort((a, b) => (a.player.epNext || 0) - (b.player.epNext || 0))[0];
    if (weakest?.player) {
      const budget = weakest.player.price + bank;
      const best = idx.players
        .filter(
          (p) =>
            p.pos === weakest.player.pos &&
            !owned.has(p.id) &&
            p.status === 'a' &&
            p.price <= budget + 0.001
        )
        .sort((a, b) => b.epNext - a.epNext)[0];
      if (best && best.epNext > weakest.player.epNext + 0.05) {
        suggestion = {
          sell: weakest.player,
          buy: best,
          gain: best.epNext - weakest.player.epNext,
          budget,
        };
      }
    }
  }

  // ترتيبك في ليدجاتك الكلاسيك
  let leagues = [];
  if (entry?.leagues?.classic?.length) {
    const list = entry.leagues.classic.slice(0, 3);
    const settled = await Promise.allSettled(list.map((l) => getLeagueStandings(l.id, 1)));
    leagues = list.map((l, i) => {
      const res = settled[i];
      const rows = res.status === 'fulfilled' ? res.value?.standings?.results || [] : [];
      const mine = rows.find((r) => r.entry === id);
      return {
        name: l.name,
        rank: mine?.rank ?? null,
        points: mine?.total ?? null,
        size: rows.length,
        ok: res.status === 'fulfilled',
      };
    });
  }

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

      {suggestion ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>ترشيح ترانسفير واحد</h3>
            <span className="badge neutral">تقدير shifofpl</span>
          </div>
          <div className="swap">
            <div className="swap-side out">
              <span className="swap-tag">بيع</span>
              <Avatar src={suggestion.sell.photoUrl} name={suggestion.sell.nameAr} />
              <div className="who">
                <b>{suggestion.sell.nameAr}</b>
                <span>
                  {suggestion.sell.teamAr} · {price(suggestion.sell.price)} · xP {suggestion.sell.epNext.toFixed(1)}
                </span>
              </div>
            </div>
            <div className="swap-mid">←</div>
            <div className="swap-side in">
              <span className="swap-tag">اشتري</span>
              <Avatar src={suggestion.buy.photoUrl} name={suggestion.buy.nameAr} />
              <div className="who">
                <b>{suggestion.buy.nameAr}</b>
                <span>
                  {suggestion.buy.teamAr} · {price(suggestion.buy.price)} · xP {suggestion.buy.epNext.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
          <p className="muted small" style={{ marginBottom: 0 }}>
            الترشيح مبني على النقاط المتوقعة الرسمية من FPL وميزانيتك (البنك + سعر البيع) — فرق
            <b> +{suggestion.gain.toFixed(1)} xP</b> للجولة الجاية. ده تقدير آلي، مش توصية مؤكدة.
          </p>
        </div>
      ) : null}

      {leagues.length ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head">
            <h3>ترتيبك في ليدجاتك</h3>
            <span className="badge neutral">{leagues.length} ليدج</span>
          </div>
          <div className="rows">
            {leagues.map((l) => (
              <div className="row" key={l.name} style={{ gridTemplateColumns: '1fr auto auto' }}>
                <div className="who">
                  <b>{l.name}</b>
                  <span>{l.ok ? `من أول ${l.size} في الليدج` : 'مش قادرين نجيب الليدج دلوقتي'}</span>
                </div>
                <b style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {l.rank ? `#${l.rank}` : 'بره أول ٥٠'}
                </b>
                <span className="badge neutral">{l.points ?? '—'} نقطة</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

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

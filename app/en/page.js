import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, formatDeadline } from '../../lib/fpl';

export const revalidate = 60;
// Static on purpose: no live FPL fetch at request time.
export const dynamic = 'force-static';
export const metadata = { title: 'shifofpl — Arabic FPL data', description: 'Arabic-language Fantasy Premier League stats built on the official FPL API.' };

export default async function EnglishPage() {
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const { players, next, current } = idx;
  const gw = next || current;
  const top = [...players].sort((a, b) => b.epNext - a.epNext).slice(0, 10);

  return (
    <section className="section">
      <div className="wrap">
        <div className="shead">
          <span className="sicon" aria-hidden="true">🇬🇧</span>
          <h2>shifofpl in English</h2>
          <span className="sbadge">GW {gw?.id}</span>
        </div>
        <div className="sbody">
          <p className="muted" style={{ marginTop: 0, lineHeight: 1.9 }}>
            shifofpl is an Arabic-first Fantasy Premier League site. Every number comes from the official FPL API and is
            refreshed on the server every minute. Player, team and position names are shown in Arabic; the table below
            keeps the Latin spelling.
          </p>
          <p className="muted" style={{ lineHeight: 1.9 }}>
            Deadline for GW {gw?.id}: {formatDeadline(gw?.deadline_time)} (Cairo time). Expected lineups and any
            recommendation we compute ourselves are labelled as estimates — never as confirmed news.
          </p>
          <div className="rows">
            {top.map((p) => (
              <div className="row" key={p.id} style={{ gridTemplateColumns: '1fr auto auto auto' }}>
                <div className="who">
                  <b>{p.name}</b>
                  <span>{p.team} · {p.pos} · £{p.price.toFixed(1)}m</span>
                </div>
                <span className="badge neutral">{p.selected.toFixed(1)}% owned</span>
                <b style={{ fontVariantNumeric: 'tabular-nums' }}>{p.points} pts</b>
                <b style={{ fontVariantNumeric: 'tabular-nums' }}>{p.epNext.toFixed(1)} xP</b>
              </div>
            ))}
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>
            The Arabic site is the main one: <Link href="/">shifofpl الرئيسية</Link>.
          </p>
        </div>
        <div className="sfoot">
          <span>←</span>
          <span>Independent fan project. Not affiliated with the Premier League or Fantasy Premier League.</span>
        </div>
      </div>
    </section>
  );
}

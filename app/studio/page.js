import Link from 'next/link';
import { getBootstrap, getFixtures, buildIndex, formatDeadline, price } from '../../lib/fpl';
import Avatar from '../../components/Avatar';

export const revalidate = 60;
// Static on purpose: no live FPL fetch at request time.
export const dynamic = 'force-static';
export const metadata = { title: 'ستوديو shifofpl', description: 'أدوات الفانتازي: اختيار اللاعبين، خطة الماتشات، وفحص فريقك.' };

export default async function StudioPage() {
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const { players, next, current } = idx;
  const gw = next || current;

  const positions = [
    { pos: 'GKP', label: 'حراسة' },
    { pos: 'DEF', label: 'دفاع' },
    { pos: 'MID', label: 'وسط' },
    { pos: 'FWD', label: 'هجوم' },
  ];

  return (
    <>
      <section className="section">
        <div className="wrap">
          <div className="shead">
            <span className="sicon" aria-hidden="true">🎛️</span>
            <h2>ستوديو shifofpl</h2>
            <span className="sbadge">الجولة {gw?.id}</span>
          </div>
          <div className="sbody">
            <div className="grid three">
              <Link className="tool" href="/players">
                <b>كل اللاعبين</b>
                <span>فلتر بالمكان والسعر والملكية، ورتّب بأي رقم.</span>
              </Link>
              <Link className="tool" href="/fixtures">
                <b>خطة الماتشات</b>
                <span>صعوبة المباريات لكل فريق على الجولات الجاية.</span>
              </Link>
              <Link className="tool" href="/team">
                <b>فريقي</b>
                <span>حط ID فريقك وتشوف تشكيلتك ونقاطك وترتيبك.</span>
              </Link>
            </div>
          </div>
          <div className="sfoot">
            <span>←</span>
            <span>ديدلاين الجولة {gw?.id}: {formatDeadline(gw?.deadline_time)} بتوقيت القاهرة.</span>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="shead">
            <span className="sicon" aria-hidden="true">📈</span>
            <h2>أعلى نقاط متوقعة في كل مركز</h2>
            <span className="sbadge">من FPL</span>
          </div>
          <div className="sbody">
            <div className="grid two">
              {positions.map((g) => {
                const list = players
                  .filter((p) => p.pos === g.pos && p.status !== 'u')
                  .sort((a, b) => b.epNext - a.epNext)
                  .slice(0, 5);
                return (
                  <div key={g.pos}>
                    <h4 style={{ margin: '4px 0 10px', fontSize: 14 }}>{g.label}</h4>
                    <div className="rows">
                      {list.map((p) => (
                        <Link className="row" key={p.id} href={`/players/${p.id}`} style={{ gridTemplateColumns: '34px 1fr auto' }}>
                          <Avatar src={p.photoUrl} name={p.nameAr} />
                          <div className="who">
                            <b>{p.nameAr}</b>
                            <span>{p.teamAr} · {price(p.price)}</span>
                          </div>
                          <b style={{ fontVariantNumeric: 'tabular-nums' }}>{p.epNext.toFixed(1)}</b>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="sfoot">
            <span>←</span>
            <span>النقاط المتوقعة رقم رسمي من FPL لكل لاعب في الجولة الجاية.</span>
          </div>
        </div>
      </section>
    </>
  );
}

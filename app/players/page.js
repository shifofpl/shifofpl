import { getBootstrap, getFixtures, buildIndex } from '../../lib/fpl';
import PlayersTable from './PlayersTable';

export const revalidate = 60;
// Prerendered on purpose: the page must not depend on a live FPL fetch at
// request time (that is what made the Vercel function return 500).
export const dynamic = 'force-static';

export const metadata = {
  title: 'جدول اللاعبين',
  description: 'كل لاعيبة البريميرليج في الفانتازي بالعربي: السعر، النقاط، الفورمة، الملكية، وصعوبة المباريات الجاية.',
};

function toRow(p) {
  return {
    id: p.id, name: p.name, nameAr: p.nameAr, fullName: p.fullName,
    teamId: p.teamId, team: p.team, teamAr: p.teamAr,
    pos: p.pos, posAr: p.posAr, price: p.price, priceChange: p.priceChange,
    points: p.points, form: p.form, selected: p.selected, photoUrl: p.photoUrl,
    fixtures: p.fixtures.map((f) => ({ opponentShort: f.opponentShort, difficulty: f.difficulty, event: f.event })),
  };
}

const SORTS = new Set(['points', 'form', 'selected', 'price', 'name', 'team', 'pos']);

export default async function PlayersPage() {
  const params = {};
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const sort = 'points';
  const dir = 'desc';

  return (
    <div className="wrap">
      <div className="card">
        <div className="card-head">
          <h2>جدول اللاعبين</h2>
          <span className="badge neutral">
            {idx.players.length} لاعب · الجولة {idx.next?.id || idx.current?.id}
          </span>
        </div>
        <p className="muted small" style={{ marginTop: -10, marginBottom: 16 }}>
          كل الأرقام من الـAPI الرسمي للفانتازي، وبتتحدث على السيرفر كل دقيقة. دوس على أي عمود عشان ترتب.
        </p>
        <PlayersTable
          players={idx.players.map(toRow)}
          teams={idx.teams}
          initialSort={sort}
          initialDir={dir}
          initialQuery={params?.q || ''}
        />
      </div>
    </div>
  );
}

import { getBootstrap, getFixtures, buildIndex } from '../../lib/fpl';
import PlayersTable from './PlayersTable';

export const revalidate = 60;

export const metadata = {
  title: 'جدول اللاعبين',
  description: 'كل لاعيبة البريميرليج في الفانتازي بالعربي: السعر، النقاط، الفورمة، الملكية، وصعوبة المباريات الجاية.',
};

// Only the fields the table actually renders, so the page payload stays small.
function toRow(p) {
  return {
    id: p.id,
    name: p.name,
    nameAr: p.nameAr,
    fullName: p.fullName,
    teamId: p.teamId,
    team: p.team,
    teamAr: p.teamAr,
    teamShort: p.teamShort,
    pos: p.pos,
    posAr: p.posAr,
    price: p.price,
    priceChange: p.priceChange,
    points: p.points,
    form: p.form,
    selected: p.selected,
    minutes: p.minutes,
    goals: p.goals,
    assists: p.assists,
    xgi: p.xgi,
    defcon: p.defcon,
    photoUrl: p.photoUrl,
    fixtures: p.fixtures.map((f) => ({
      opponentShort: f.opponentShort,
      home: f.home,
      difficulty: f.difficulty,
      event: f.event,
    })),
  };
}

const SORTS = new Set(['points', 'form', 'selected', 'price', 'goals', 'assists', 'minutes', 'xgi', 'defcon', 'name']);

export default async function PlayersPage({ searchParams }) {
  const params = await searchParams;
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const sort = SORTS.has(params?.sort) ? params.sort : 'points';
  const dir = params?.dir === 'asc' ? 'asc' : 'desc';

  return (
    <div className="wrap">
      <div className="section-title">
        <h2>جدول اللاعبين — {idx.players.length} لاعب</h2>
        <span className="muted">الجولة {idx.next?.id || idx.current?.id}</span>
      </div>
      <p className="muted" style={{ marginTop: -6 }}>
        كل الأرقام من الـAPI الرسمي للفانتازي، بتتحدث على السيرفر كل دقيقة. دوس على أي عمود عشان ترتب،
        واكتب اسم اللاعب بالعربي أو الإنجليزي في البحث.
      </p>
      <PlayersTable
        players={idx.players.map(toRow)}
        teams={idx.teams}
        initialSort={sort}
        initialDir={dir}
        initialQuery={params?.q || ''}
      />
    </div>
  );
}

import { getBootstrap, getFixtures, buildIndex } from '../../lib/fpl';
import PlayersTable from './PlayersTable';

export const revalidate = 60;

export const metadata = {
  title: 'جدول اللاعبين',
  description: 'كل لاعيبة البريميرليج في الفانتازي بالعربي: السعر، النقاط، الفورمة، الملكية، وصعوبة المباريات الجاية.',
};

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
        players={idx.players}
        teams={idx.teams}
        initialSort={sort}
        initialDir={dir}
        initialQuery={params?.q || ''}
      />
    </div>
  );
}

import { getBootstrap, getFixtures, buildIndex, formatKickoff, formatDeadline } from '../../lib/fpl';
import FixturesBoard from './FixturesBoard';

export const revalidate = 120;
// Static on purpose: no FPL fetch at request time (a runtime fetch is what made
// the Vercel function return 500). The gameweek switch runs in the browser.
export const dynamic = 'force-static';

export const metadata = {
  title: 'مباريات الجولة',
  description: 'جدول مباريات البريميرليج جولة بجولة بالعربي، مع صعوبة كل مباراة في الفانتازي.',
};

export default async function FixturesPage() {
  const [bootstrap, fixtures] = await Promise.all([getBootstrap(), getFixtures()]);
  const idx = buildIndex(bootstrap, fixtures);
  const currentId = idx.current?.id || 1;

  const teamById = {};
  idx.teams.forEach((t) => {
    teamById[t.id] = { nameAr: t.nameAr, short: (t.short || '').slice(0, 3), stadiumAr: t.stadiumAr };
  });

  const rounds = {};
  (idx.gameweeks || []).forEach((e) => {
    rounds[String(e.id)] = { matches: [], deadline: formatDeadline(e.deadline_time), total: 0 };
  });
  fixtures.forEach((f) => {
    const bucket = rounds[String(f.event)];
    if (!bucket) return;
    bucket.matches.push({
      id: f.id,
      h: f.team_h,
      a: f.team_a,
      hs: f.team_h_score,
      as: f.team_a_score,
      hd: f.team_h_difficulty,
      ad: f.team_a_difficulty,
      finished: f.finished,
      kickoff: formatKickoff(f.kickoff_time),
    });
  });
  Object.values(rounds).forEach((r) => {
    r.matches.sort((x, y) => String(x.kickoff).localeCompare(String(y.kickoff)));
    r.total = r.matches.length;
  });

  return (
    <div className="wrap">
      <FixturesBoard rounds={rounds} currentId={currentId} teamById={teamById} />
    </div>
  );
}

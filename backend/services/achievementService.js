import Achievement from '../models/Achievement.js';
import EventCheckIn from '../models/EventCheckIn.js';

export const ACHIEVEMENT_DEFINITIONS = [
  {
    key: 'first_step',
    name: 'First Step',
    description: 'Completed your first verified event check-in.',
    icon: 'Footprints',
    check: (stats) => stats.totalAttended >= 1,
  },
  {
    key: 'active_student',
    name: 'Active Student',
    description: 'Attended 5 verified campus activities.',
    icon: 'Flame',
    check: (stats) => stats.totalAttended >= 5,
  },
  {
    key: 'campus_explorer',
    name: 'Campus Explorer',
    description: 'Attended activities across 3 different categories.',
    icon: 'Compass',
    check: (stats) => stats.uniqueCategories >= 3,
  },
  {
    key: 'team_player',
    name: 'Team Player',
    description: 'Participated in a collaborative team activity.',
    icon: 'Users',
    check: (stats) => stats.teamActivities >= 1,
  },
  {
    key: 'hackathon_participant',
    name: 'Hackathon Participant',
    description: 'Checked in to a campus hackathon.',
    icon: 'Code2',
    check: (stats) => stats.hackathons >= 1,
  },
  {
    key: 'community_contributor',
    name: 'Community Contributor',
    description: 'Participated in a volunteering campaign.',
    icon: 'HeartHandshake',
    check: (stats) => stats.volunteering >= 1,
  },
  {
    key: 'workshop_explorer',
    name: 'Workshop Explorer',
    description: 'Attended 3 campus workshops.',
    icon: 'Lightbulb',
    check: (stats) => stats.workshops >= 3,
  },
];

export async function awardAchievementsForUser(userId) {
  const [checkIns, existing] = await Promise.all([
    EventCheckIn.find({ user: userId })
      .populate('post', 'category lookingForTeammates')
      .lean(),
    Achievement.find({ user: userId }).select('key').lean(),
  ]);

  const validCheckIns = checkIns.filter((c) => c.post);
  const categories = new Set();
  let teamActivities = 0;
  let hackathons = 0;
  let volunteering = 0;
  let workshops = 0;

  for (const item of validCheckIns) {
    const { category, lookingForTeammates } = item.post;
    if (category) categories.add(category);
    if (lookingForTeammates || category === 'Project Teams') teamActivities += 1;
    if (category === 'Hackathons') hackathons += 1;
    if (category === 'Volunteering') volunteering += 1;
    if (category === 'Workshops') workshops += 1;
  }

  const stats = {
    totalAttended: validCheckIns.length,
    uniqueCategories: categories.size,
    teamActivities,
    hackathons,
    volunteering,
    workshops,
  };

  const existingKeys = new Set(existing.map((e) => e.key));
  const newlyAwarded = [];

  for (const def of ACHIEVEMENT_DEFINITIONS) {
    if (!existingKeys.has(def.key) && def.check(stats)) {
      try {
        const created = await Achievement.create({
          user: userId,
          key: def.key,
          name: def.name,
          description: def.description,
          icon: def.icon,
        });
        newlyAwarded.push(created);
      } catch (err) {
        // Ignore duplicate key race condition safely
        if (err.code !== 11000) throw err;
      }
    }
  }

  return newlyAwarded;
}

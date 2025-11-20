export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
};

export const sampleBadges: Badge[] = [
  {
    id: 'badge-trail',
    name: 'Trail Streak',
    description: 'Logged walks 7 days in a row',
    icon: '🥾',
  },
  {
    id: 'badge-explorer',
    name: 'Explorer Bonus',
    description: 'Discovered a new park',
    icon: '🗺️',
  },
];



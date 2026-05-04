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
  {
    id: 'badge-early',
    name: 'Early Riser',
    description: 'Logged activity before 8am',
    icon: '🌅',
  },
  {
    id: 'badge-50miles',
    name: '50 Mile Club',
    description: 'Walked 50 total miles',
    icon: '🏃',
  },
  {
    id: 'badge-beach',
    name: 'Beach Pup',
    description: 'Logged an outdoor session',
    icon: '🌊',
  },
];

export const XP_LEVELS = [
  { level: 1, label: 'New Pup', minXP: 0 },
  { level: 2, label: 'Trail Trot', minXP: 100 },
  { level: 3, label: 'Park Pro', minXP: 300 },
  { level: 4, label: 'Explorer', minXP: 600 },
  { level: 5, label: 'Pack Leader', minXP: 1000 },
  { level: 6, label: 'Trail Legend', minXP: 2000 },
];

export function getLevelFromXP(totalXP: number) {
  let current = XP_LEVELS[0];
  for (const lvl of XP_LEVELS) {
    if (totalXP >= lvl.minXP) current = lvl;
  }
  const nextIndex = XP_LEVELS.indexOf(current) + 1;
  const next = XP_LEVELS[nextIndex] ?? null;
  const progressToNext = next ? (totalXP - current.minXP) / (next.minXP - current.minXP) : 1;
  return { current, next, progressToNext };
}

export function getStreakMessage(streak: number): string {
  if (streak === 0) return "Start your streak today! 🐾";
  if (streak === 1) return "Day 1 — let's go! 🔥";
  if (streak < 7) return `${streak} days strong! Keep it up 🔥`;
  if (streak < 14) return `${streak} day streak! You're on fire 🔥`;
  if (streak < 30) return `${streak} days! Bailey is proud 🏆`;
  return `${streak} day legend! 🥇`;
}

export function shouldCelebrate(streak: number): boolean {
  return [3, 7, 14, 21, 30, 60, 100].includes(streak);
}

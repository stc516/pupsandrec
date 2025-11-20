import type { PetProfile } from '@/types/pet';

export const samplePets: PetProfile[] = [
  {
    id: 'bailey',
    name: 'Bailey',
    breed: 'Husky',
    color: 'Black / White',
    sex: 'female',
    birthday: '2019-03-18',
    weightLbs: 52,
    avatar:
      'https://images.unsplash.com/photo-1548192759-98c07c6632ce?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=900&q=80',
    ],
    achievements: [
      {
        id: 'streak-7',
        name: 'Trail Streak',
        description: 'Logged walks 7 days in a row',
        earnedAt: '2025-11-12',
      },
    ],
    level: 3,
    title: 'Explorer Pup Lv. 3',
    points: 1280,
    hometown: 'Portland, OR',
    favoriteParks: ['Forest Park', 'Mt. Tabor Off-Leash'],
  },
  {
    id: 'meiomi',
    name: 'Meiomi',
    breed: 'Mixed Breed',
    color: 'Tan',
    sex: 'female',
    birthday: '2021-08-09',
    weightLbs: 38,
    avatar:
      'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1548192759-98c07c6632ce?auto=format&fit=crop&w=900&q=80',
    ],
    achievements: [
      {
        id: 'new-park',
        name: 'Trailblazer',
        description: 'Discovered a new park this week',
        earnedAt: '2025-11-15',
      },
    ],
    level: 2,
    title: 'Scout Pup Lv. 2',
    points: 840,
    hometown: 'Seattle, WA',
    favoriteParks: ['Green Lake Park', 'Magnuson Dog Beach'],
  },
];


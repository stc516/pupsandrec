export type PetAchievement = {
  id: string;
  name: string;
  description: string;
  earnedAt: string;
};

export type HealthRecordType = 'vet-visit' | 'medication' | 'vaccination' | 'allergy' | 'other';

export type HealthRecord = {
  id: string;
  type: HealthRecordType;
  date: string;
  notes: string;
};

export type PetProfile = {
  id: string;
  name: string;
  breed: string;
  color: string;
  sex: 'male' | 'female';
  birthday: string;
  weightLbs: number;
  avatar: string;
  gallery: string[];
  achievements: PetAchievement[];
  level: number;
  title: string;
  points: number;
  hometown: string;
  favoriteParks: string[];
  notes: string;
  healthRecords: HealthRecord[];
};


import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { samplePets } from '@/data/samplePets';
import type { HealthRecord, HealthRecordType, PetProfile } from '@/types/pet';

export const XP_VALUES = {
  walk: 30,
  run: 40,
  fetch: 20,
  training: 25,
  journal: 15,
  photo: 10,
  reminder: 5,
  default: 20,
} as const;

function activityTypeToXpKey(activityType: string): keyof typeof XP_VALUES {
  if (activityType === 'park') return 'walk';
  if (activityType === 'play') return 'fetch';
  if (activityType in XP_VALUES && activityType !== 'default') {
    return activityType as keyof typeof XP_VALUES;
  }
  return 'default';
}

type ThemeMode = 'light' | 'dark' | 'system';
export type PetContextMode = 'single' | 'all';
export type TrainingDifficulty = 'easy' | 'medium' | 'hard';

export type TrainingTask = {
  id: string;
  title: string;
  minutes: number;
};

export type TrainingDay = {
  day: number;
  focus: string;
  tasks: TrainingTask[];
};

export type TrainingPlan = {
  id: string;
  title: string;
  description: string;
  difficulty: TrainingDifficulty;
  durationDays: number;
  days: TrainingDay[];
};

export type ActiveTrainingState = {
  planId: string;
  startDateISO: string;
  completedDayNumbers: number[];
  completedTaskIds: string[];
};

export type ReminderFrequency = 'none' | 'daily' | 'weekly' | 'monthly';

export type ReminderRecurrence = {
  frequency: ReminderFrequency;
  interval?: number;
  until?: string;
};

export type ReminderType = 'walk' | 'vet-appointment' | 'medication' | 'grooming' | 'other';

export type Reminder = {
  id: string;
  petId: string;
  type: ReminderType;
  title: string;
  dateTimeISO: string;
  recurrence?: ReminderRecurrence;
};

export type ActivityType = 'walk' | 'park' | 'training' | 'play' | 'other';

export type ActivityLog = {
  id: string;
  petId: string;
  type: ActivityType;
  dateISO: string;
  durationMinutes?: number;
  distanceMi?: number;
  notes?: string;
};

export type JournalEntry = {
  id: string;
  petId: string;
  title: string;
  body: string;
  mood: string;
  timestamp: string;
  tags: string[];
  shared: boolean;
};

export type FeedPost = {
  id: string;
  userId?: string;
  petId?: string;
  petIds?: string[];
  journalEntryId?: string | null;
  caption: string;
  media: string[];
  activityType?: string | null;
  createdAt: string;
};

export type MedicalRecordType = 'vet-visit' | 'medication' | 'vaccination' | 'allergy' | 'other';

export type MedicalRecord = {
  id: string;
  userId?: string;
  petId: string;
  title: string;
  notes: string;
  date: string;
  type: MedicalRecordType;
  medication?: string;
  dosage?: string;
  veterinarian?: string;
  attachments: string[];
};

export type OnboardingState = {
  introSeen: boolean;
  dismissed: boolean;
};

export type StreakData = {
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null;
  totalXP: number;
  todayXP: number;
  lastXPDate: string | null;
};

export type AuthUserState = {
  id: string;
  email: string;
} | null;

export const TRAINING_PLANS: TrainingPlan[] = [
  {
    id: 'focus-foundation',
    title: 'Focus Foundation',
    description: 'Build engagement and loose-leash basics.',
    difficulty: 'easy',
    durationDays: 7,
    days: [
      {
        day: 1,
        focus: 'Engagement',
        tasks: [
          { id: 'ff-d1-t1', title: 'Name game reps', minutes: 8 },
          { id: 'ff-d1-t2', title: 'Loose leash warmup', minutes: 12 },
        ],
      },
      {
        day: 2,
        focus: 'Recall',
        tasks: [
          { id: 'ff-d2-t1', title: 'Short recall rounds', minutes: 10 },
          { id: 'ff-d2-t2', title: 'Focus around distractions', minutes: 12 },
        ],
      },
      {
        day: 3,
        focus: 'Duration',
        tasks: [
          { id: 'ff-d3-t1', title: 'Sit/stay ladder', minutes: 10 },
          { id: 'ff-d3-t2', title: 'Reward timing drills', minutes: 10 },
        ],
      },
    ],
  },
  {
    id: 'trail-confidence',
    title: 'Trail Confidence',
    description: 'Condition for longer outdoor sessions.',
    difficulty: 'medium',
    durationDays: 14,
    days: [
      {
        day: 1,
        focus: 'Pace control',
        tasks: [
          { id: 'tc-d1-t1', title: 'Structured heel walk', minutes: 15 },
          { id: 'tc-d1-t2', title: 'Sniff break resets', minutes: 8 },
        ],
      },
      {
        day: 2,
        focus: 'Distraction proofing',
        tasks: [
          { id: 'tc-d2-t1', title: 'Recall near trails', minutes: 12 },
          { id: 'tc-d2-t2', title: 'Impulse control reps', minutes: 10 },
        ],
      },
      {
        day: 3,
        focus: 'Endurance',
        tasks: [
          { id: 'tc-d3-t1', title: 'Steady pace walk', minutes: 20 },
          { id: 'tc-d3-t2', title: 'Cool-down focus', minutes: 8 },
        ],
      },
    ],
  },
  {
    id: 'advanced-adventure',
    title: 'Advanced Adventure',
    description: 'Level up reliability in dynamic environments.',
    difficulty: 'hard',
    durationDays: 21,
    days: [
      {
        day: 1,
        focus: 'Complex cues',
        tasks: [
          { id: 'aa-d1-t1', title: 'Directional command drills', minutes: 12 },
          { id: 'aa-d1-t2', title: 'Long-distance recall', minutes: 15 },
        ],
      },
      {
        day: 2,
        focus: 'Environmental confidence',
        tasks: [
          { id: 'aa-d2-t1', title: 'Novel surface walk', minutes: 15 },
          { id: 'aa-d2-t2', title: 'Settle around activity', minutes: 12 },
        ],
      },
      {
        day: 3,
        focus: 'Precision',
        tasks: [
          { id: 'aa-d3-t1', title: 'Marker timing practice', minutes: 10 },
          { id: 'aa-d3-t2', title: 'Sequence chaining', minutes: 15 },
        ],
      },
    ],
  },
];

type AppState = {
  pets: PetProfile[];
  activePetId: string;
  petContextMode: PetContextMode;
  theme: ThemeMode;
  authUser: AuthUserState;
  isAuthReady: boolean;
  onboarding: OnboardingState;
  reminders: Reminder[];
  activities: ActivityLog[];
  journalEntries: JournalEntry[];
  feedPosts: FeedPost[];
  medicalRecords: MedicalRecord[];
  activeTrainingByPet: Record<string, ActiveTrainingState | undefined>;
  streak: StreakData;
  setActivePet: (id: string) => void;
  setAllPetsMode: () => void;
  setPetContextMode: (mode: PetContextMode) => void;
  setTheme: (mode: ThemeMode) => void;
  setAuthUser: (user: AuthUserState) => void;
  setAuthReady: (isReady: boolean) => void;
  clearAuthState: () => void;
  clearPetCache: () => void;
  clearJournalCache: () => void;
  clearActivityCache: () => void;
  clearRemindersCache: () => void;
  clearFeedCache: () => void;
  clearMedicalCache: () => void;
  upsertPet: (pet: PetProfile) => void;
  addPet: (input: {
    name: string;
    breed: string;
    birthday: string;
    weightLbs: number;
    notes: string;
    avatar?: string;
  }) => string;
  updatePet: (
    petId: string,
    updates: Partial<Pick<PetProfile, 'name' | 'breed' | 'birthday' | 'weightLbs' | 'notes' | 'avatar'>>,
  ) => void;
  deletePet: (petId: string) => void;
  addHealthRecord: (petId: string, input: { type: HealthRecordType; date: string; notes: string }) => void;
  updateHealthRecord: (petId: string, recordId: string, updates: Partial<Pick<HealthRecord, 'type' | 'date' | 'notes'>>) => void;
  deleteHealthRecord: (petId: string, recordId: string) => void;
  dismissOnboarding: () => void;
  resumeOnboarding: () => void;
  restartOnboarding: () => void;
  addReminder: (input: Omit<Reminder, 'id'>) => void;
  setReminders: (reminders: Reminder[]) => void;
  upsertReminder: (reminder: Reminder) => void;
  updateReminder: (id: string, updates: Partial<Omit<Reminder, 'id' | 'petId'>>) => void;
  deleteReminder: (id: string) => void;
  addActivity: (input: Omit<ActivityLog, 'id'>) => void;
  upsertActivity: (activity: ActivityLog) => void;
  updateActivity: (id: string, updates: Partial<Omit<ActivityLog, 'id' | 'petId'>>) => void;
  deleteActivity: (id: string) => void;
  setJournalEntries: (entries: JournalEntry[]) => void;
  addJournalEntry: (input: Omit<JournalEntry, 'id'>) => string;
  upsertJournalEntry: (entry: JournalEntry) => void;
  updateJournalEntry: (id: string, updates: Partial<Omit<JournalEntry, 'id' | 'petId'>>) => void;
  deleteJournalEntry: (id: string) => void;
  setFeedPosts: (posts: FeedPost[]) => void;
  addFeedPost: (input: Omit<FeedPost, 'id'>) => string;
  upsertFeedPost: (post: FeedPost) => void;
  updateFeedPost: (id: string, updates: Partial<Omit<FeedPost, 'id' | 'userId'>>) => void;
  deleteFeedPost: (id: string) => void;
  setMedicalRecords: (records: MedicalRecord[]) => void;
  addMedicalRecord: (input: Omit<MedicalRecord, 'id'>) => string;
  upsertMedicalRecord: (record: MedicalRecord) => void;
  updateMedicalRecord: (
    id: string,
    updates: Partial<Omit<MedicalRecord, 'id' | 'userId' | 'petId'>>,
  ) => void;
  deleteMedicalRecord: (id: string) => void;
  startTrainingPlan: (petId: string, planId: string, startDateISO?: string) => void;
  toggleTrainingTask: (petId: string, taskId: string) => void;
  completeTrainingDay: (petId: string, dayNumber: number, requiredTaskIds: string[]) => boolean;
  resetTrainingPlan: (petId: string) => void;
  restartTrainingPlan: (petId: string) => void;
  awardXP: (activityType: string) => number;
  checkAndUpdateStreak: () => void;
  resetDailyXPIfNeeded: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
  pets: samplePets,
  activePetId: samplePets[0]?.id ?? '',
  petContextMode: 'single',
  theme: 'system',
  authUser: null,
  isAuthReady: false,
  onboarding: {
    introSeen: false,
    dismissed: false,
  },
  reminders: [
    {
      id: 'rem-1',
      petId: 'bailey',
      type: 'walk',
      title: 'Morning walk',
      dateTimeISO: new Date().toISOString(),
      recurrence: { frequency: 'daily', interval: 1 },
    },
    {
      id: 'rem-2',
      petId: 'bailey',
      type: 'medication',
      title: 'Joint supplement',
      dateTimeISO: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString(),
      recurrence: { frequency: 'daily', interval: 1 },
    },
    {
      id: 'rem-3',
      petId: 'meiomi',
      type: 'grooming',
      title: 'Grooming appointment',
      dateTimeISO: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
      recurrence: { frequency: 'monthly', interval: 1 },
    },
  ],
  activities: [
    {
      id: 'act-1',
      petId: 'bailey',
      type: 'walk',
      dateISO: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      durationMinutes: 46,
      distanceMi: 2.8,
      notes: 'Sunrise trail loop.',
    },
    {
      id: 'act-2',
      petId: 'bailey',
      type: 'training',
      dateISO: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      durationMinutes: 20,
      notes: 'Recall focus reps.',
    },
    {
      id: 'act-3',
      petId: 'meiomi',
      type: 'play',
      dateISO: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
      durationMinutes: 30,
      distanceMi: 0.6,
      notes: 'Beach zoomies.',
    },
  ],
  journalEntries: [],
  feedPosts: [],
  medicalRecords: [],
  activeTrainingByPet: {},
  streak: {
    currentStreak: 0,
    longestStreak: 0,
    lastLoggedDate: null,
    totalXP: 0,
    todayXP: 0,
    lastXPDate: null,
  },
  setActivePet: (id) => set({ activePetId: id, petContextMode: 'single' }),
  setAllPetsMode: () => set({ petContextMode: 'all' }),
  setPetContextMode: (mode) => set({ petContextMode: mode }),
  setTheme: (mode) => set({ theme: mode }),
  setAuthUser: (user) => set({ authUser: user }),
  setAuthReady: (isReady) => set({ isAuthReady: isReady }),
  clearAuthState: () => set({ authUser: null, isAuthReady: true }),
  clearPetCache: () =>
    set(() => ({
      pets: [],
      activePetId: '',
      petContextMode: 'single',
    })),
  clearJournalCache: () =>
    set(() => ({
      journalEntries: [],
    })),
  clearActivityCache: () =>
    set(() => ({
      activities: [],
    })),
  clearRemindersCache: () =>
    set(() => ({
      reminders: [],
    })),
  clearFeedCache: () =>
    set(() => ({
      feedPosts: [],
    })),
  clearMedicalCache: () =>
    set(() => ({
      medicalRecords: [],
    })),
  upsertPet: (pet) =>
    set((state) => {
      const existingIndex = state.pets.findIndex(({ id }) => id === pet.id);
      if (existingIndex >= 0) {
        const nextPets = [...state.pets];
        nextPets[existingIndex] = pet;
        return { pets: nextPets };
      }
      return { pets: [...state.pets, pet] };
    }),
  addPet: (input) => {
    const nextId = `pet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      pets: [
        ...state.pets,
        {
          id: nextId,
          name: input.name.trim(),
          breed: input.breed.trim(),
          birthday: input.birthday,
          weightLbs: input.weightLbs,
          notes: input.notes.trim(),
          avatar: input.avatar?.trim() || '',
          color: 'Unknown',
          sex: 'female',
          gallery: [],
          achievements: [],
          level: 1,
          title: 'New Pup',
          points: 0,
          hometown: 'Unknown',
          favoriteParks: [],
          healthRecords: [],
        },
      ],
      activePetId: nextId,
    }));
    return nextId;
  },
  updatePet: (petId, updates) =>
    set((state) => ({
      pets: state.pets.map((pet) =>
        pet.id === petId
          ? {
              ...pet,
              ...updates,
              name: updates.name !== undefined ? updates.name.trim() : pet.name,
              breed: updates.breed !== undefined ? updates.breed.trim() : pet.breed,
              notes: updates.notes !== undefined ? updates.notes.trim() : pet.notes,
              avatar: updates.avatar !== undefined ? updates.avatar.trim() : pet.avatar,
            }
          : pet,
      ),
    })),
  deletePet: (petId) =>
    set((state) => {
      const nextPets = state.pets.filter((pet) => pet.id !== petId);
      const nextActive =
        state.activePetId === petId ? nextPets[0]?.id ?? '' : state.activePetId;
      return {
        pets: nextPets,
        activePetId: nextActive,
        petContextMode: nextPets.length === 0 ? 'single' : state.petContextMode,
        activities: state.activities.filter((activity) => activity.petId !== petId),
        reminders: state.reminders.filter((reminder) => reminder.petId !== petId),
        feedPosts: state.feedPosts.filter((post) => {
          if (post.petId === petId) return false;
          if (post.petIds?.includes(petId)) return false;
          return true;
        }),
        medicalRecords: state.medicalRecords.filter((record) => record.petId !== petId),
        activeTrainingByPet: {
          ...state.activeTrainingByPet,
          [petId]: undefined,
        },
      };
    }),
  addHealthRecord: (petId, input) =>
    set((state) => ({
      pets: state.pets.map((pet) =>
        pet.id === petId
          ? {
              ...pet,
              healthRecords: [
                {
                  id: `health-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  type: input.type,
                  date: input.date,
                  notes: input.notes.trim(),
                },
                ...pet.healthRecords,
              ],
            }
          : pet,
      ),
    })),
  updateHealthRecord: (petId, recordId, updates) =>
    set((state) => ({
      pets: state.pets.map((pet) =>
        pet.id === petId
          ? {
              ...pet,
              healthRecords: pet.healthRecords.map((record) =>
                record.id === recordId
                  ? {
                      ...record,
                      ...updates,
                      notes: updates.notes !== undefined ? updates.notes.trim() : record.notes,
                    }
                  : record,
              ),
            }
          : pet,
      ),
    })),
  deleteHealthRecord: (petId, recordId) =>
    set((state) => ({
      pets: state.pets.map((pet) =>
        pet.id === petId
          ? {
              ...pet,
              healthRecords: pet.healthRecords.filter((record) => record.id !== recordId),
            }
          : pet,
      ),
    })),
  dismissOnboarding: () =>
    set((state) => ({
      onboarding: { ...state.onboarding, introSeen: true, dismissed: true },
    })),
  resumeOnboarding: () =>
    set((state) => ({
      onboarding: { ...state.onboarding, introSeen: true, dismissed: false },
    })),
  restartOnboarding: () =>
    set(() => ({
      onboarding: { introSeen: false, dismissed: false },
    })),
  addReminder: (input) =>
    set((state) => ({
      reminders: [
        {
          ...input,
          id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        },
        ...state.reminders,
      ],
    })),
  setReminders: (reminders) => set({ reminders }),
  upsertReminder: (reminder) =>
    set((state) => {
      const existingIndex = state.reminders.findIndex((item) => item.id === reminder.id);
      if (existingIndex >= 0) {
        const nextReminders = [...state.reminders];
        nextReminders[existingIndex] = reminder;
        return { reminders: nextReminders };
      }
      return { reminders: [reminder, ...state.reminders] };
    }),
  updateReminder: (id, updates) =>
    set((state) => ({
      reminders: state.reminders.map((reminder) =>
        reminder.id === id ? { ...reminder, ...updates } : reminder,
      ),
    })),
  deleteReminder: (id) =>
    set((state) => ({
      reminders: state.reminders.filter((reminder) => reminder.id !== id),
    })),
  addActivity: (input) =>
    set((state) => ({
      activities: [
        {
          ...input,
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        },
        ...state.activities,
      ],
    })),
  upsertActivity: (activity) =>
    set((state) => {
      const existingIndex = state.activities.findIndex((item) => item.id === activity.id);
      if (existingIndex >= 0) {
        const nextActivities = [...state.activities];
        nextActivities[existingIndex] = activity;
        return { activities: nextActivities };
      }
      return { activities: [activity, ...state.activities] };
    }),
  updateActivity: (id, updates) =>
    set((state) => ({
      activities: state.activities.map((activity) =>
        activity.id === id ? { ...activity, ...updates } : activity,
      ),
    })),
  deleteActivity: (id) =>
    set((state) => ({
      activities: state.activities.filter((activity) => activity.id !== id),
    })),
  setJournalEntries: (entries) => set({ journalEntries: entries }),
  addJournalEntry: (input) => {
    const nextId = `jrnl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      journalEntries: [{ ...input, id: nextId }, ...state.journalEntries],
    }));
    return nextId;
  },
  upsertJournalEntry: (entry) =>
    set((state) => {
      const existingIndex = state.journalEntries.findIndex((item) => item.id === entry.id);
      if (existingIndex >= 0) {
        const nextEntries = [...state.journalEntries];
        nextEntries[existingIndex] = entry;
        return { journalEntries: nextEntries };
      }
      return { journalEntries: [entry, ...state.journalEntries] };
    }),
  updateJournalEntry: (id, updates) =>
    set((state) => ({
      journalEntries: state.journalEntries.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              ...updates,
              title: updates.title !== undefined ? updates.title.trim() : entry.title,
              body: updates.body !== undefined ? updates.body.trim() : entry.body,
              mood: updates.mood !== undefined ? updates.mood.trim() : entry.mood,
            }
          : entry,
      ),
    })),
  deleteJournalEntry: (id) =>
    set((state) => ({
      journalEntries: state.journalEntries.filter((entry) => entry.id !== id),
    })),
  setFeedPosts: (posts) => set({ feedPosts: posts }),
  addFeedPost: (input) => {
    const nextId = `feed-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      feedPosts: [{ ...input, id: nextId }, ...state.feedPosts],
    }));
    return nextId;
  },
  upsertFeedPost: (post) =>
    set((state) => {
      const existingIndex = state.feedPosts.findIndex((item) => item.id === post.id);
      if (existingIndex >= 0) {
        const nextPosts = [...state.feedPosts];
        nextPosts[existingIndex] = post;
        return { feedPosts: nextPosts };
      }
      return { feedPosts: [post, ...state.feedPosts] };
    }),
  updateFeedPost: (id, updates) =>
    set((state) => ({
      feedPosts: state.feedPosts.map((post) =>
        post.id === id
          ? {
              ...post,
              ...updates,
              caption: updates.caption !== undefined ? updates.caption.trim() : post.caption,
            }
          : post,
      ),
    })),
  deleteFeedPost: (id) =>
    set((state) => ({
      feedPosts: state.feedPosts.filter((post) => post.id !== id),
    })),
  setMedicalRecords: (records) => set({ medicalRecords: records }),
  addMedicalRecord: (input) => {
    const nextId = `med-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      medicalRecords: [{ ...input, id: nextId }, ...state.medicalRecords],
    }));
    return nextId;
  },
  upsertMedicalRecord: (record) =>
    set((state) => {
      const existingIndex = state.medicalRecords.findIndex((item) => item.id === record.id);
      if (existingIndex >= 0) {
        const nextRecords = [...state.medicalRecords];
        nextRecords[existingIndex] = record;
        return { medicalRecords: nextRecords };
      }
      return { medicalRecords: [record, ...state.medicalRecords] };
    }),
  updateMedicalRecord: (id, updates) =>
    set((state) => ({
      medicalRecords: state.medicalRecords.map((record) =>
        record.id === id
          ? {
              ...record,
              ...updates,
              title: updates.title !== undefined ? updates.title.trim() : record.title,
              notes: updates.notes !== undefined ? updates.notes.trim() : record.notes,
            }
          : record,
      ),
    })),
  deleteMedicalRecord: (id) =>
    set((state) => ({
      medicalRecords: state.medicalRecords.filter((record) => record.id !== id),
    })),
  startTrainingPlan: (petId, planId, startDateISO) =>
    set((state) => ({
      activeTrainingByPet: {
        ...state.activeTrainingByPet,
        [petId]: {
          planId,
          startDateISO: startDateISO ?? new Date().toISOString(),
          completedDayNumbers: [],
          completedTaskIds: [],
        },
      },
    })),
  toggleTrainingTask: (petId, taskId) =>
    set((state) => {
      const current = state.activeTrainingByPet[petId];
      if (!current) return state;
      const exists = current.completedTaskIds.includes(taskId);
      return {
        activeTrainingByPet: {
          ...state.activeTrainingByPet,
          [petId]: {
            ...current,
            completedTaskIds: exists
              ? current.completedTaskIds.filter((id) => id !== taskId)
              : [...current.completedTaskIds, taskId],
          },
        },
      };
    }),
  completeTrainingDay: (petId, dayNumber, requiredTaskIds) => {
    const current = get().activeTrainingByPet[petId];
    if (!current) return false;
    const allTasksDone = requiredTaskIds.every((id) => current.completedTaskIds.includes(id));
    if (!allTasksDone) return false;

    set((state) => {
      const next = state.activeTrainingByPet[petId];
      if (!next) return state;
      if (next.completedDayNumbers.includes(dayNumber)) return state;
      return {
        activeTrainingByPet: {
          ...state.activeTrainingByPet,
          [petId]: {
            ...next,
            completedDayNumbers: [...next.completedDayNumbers, dayNumber].sort((a, b) => a - b),
          },
        },
      };
    });
    return true;
  },
  resetTrainingPlan: (petId) =>
    set((state) => ({
      activeTrainingByPet: {
        ...state.activeTrainingByPet,
        [petId]: undefined,
      },
    })),
  restartTrainingPlan: (petId) =>
    set((state) => {
      const current = state.activeTrainingByPet[petId];
      if (!current) return state;
      return {
        activeTrainingByPet: {
          ...state.activeTrainingByPet,
          [petId]: {
            ...current,
            startDateISO: new Date().toISOString(),
            completedDayNumbers: [],
            completedTaskIds: [],
          },
        },
      };
    }),
  awardXP: (activityType: string) => {
    const xp = XP_VALUES[activityTypeToXpKey(activityType)];
    const today = new Date().toISOString().split('T')[0];
    set((state) => {
      const isNewDay = state.streak.lastXPDate !== today;
      return {
        streak: {
          ...state.streak,
          totalXP: state.streak.totalXP + xp,
          todayXP: isNewDay ? xp : state.streak.todayXP + xp,
          lastXPDate: today,
        },
      };
    });
    return xp;
  },
  checkAndUpdateStreak: () => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    set((state) => {
      const last = state.streak.lastLoggedDate;
      if (last === today) return {};

      const newStreak = last === yesterday ? state.streak.currentStreak + 1 : 1;

      return {
        streak: {
          ...state.streak,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, state.streak.longestStreak),
          lastLoggedDate: today,
        },
      };
    });
  },
  resetDailyXPIfNeeded: () => {
    const today = new Date().toISOString().split('T')[0];
    set((state) => {
      if (state.streak.lastXPDate !== today) {
        return { streak: { ...state.streak, todayXP: 0 } };
      }
      return {};
    });
  },
    }),
    {
      name: 'packstride-mobile-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        pets: state.pets,
        activePetId: state.activePetId,
        petContextMode: state.petContextMode,
        theme: state.theme,
        authUser: state.authUser,
        isAuthReady: state.isAuthReady,
        onboarding: state.onboarding,
        reminders: state.reminders,
        activities: state.activities,
        journalEntries: state.journalEntries,
        feedPosts: state.feedPosts,
        medicalRecords: state.medicalRecords,
        activeTrainingByPet: state.activeTrainingByPet,
        streak: state.streak,
      }),
    },
  ),
);


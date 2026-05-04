import type { NavigatorScreenParams } from '@react-navigation/native';

export type ActivityStackParamList = {
  ActivityOverview: undefined;
  StartWalk: undefined;
  ActivityHistory: undefined;
};

export type PetsStackParamList = {
  PetsList: undefined;
  PetDetail: { petId: string };
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalEntry: { entryId: string };
};

// ── Bottom tabs (5) ───────────────────────────────────────────────────────────
export type MainTabParamList = {
  Home: undefined;
  Explore: undefined;
  Log: undefined;   // intercepted — never navigated to; triggers StartWalk modal
  Feed: undefined;
  Pack: NavigatorScreenParams<PetsStackParamList> | undefined;
};

// ── Root stack (full-screen modals + moved-from-tabs stacks) ─────────────────
export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Activity: NavigatorScreenParams<ActivityStackParamList> | undefined;
  Journal: NavigatorScreenParams<JournalStackParamList> | undefined;
  Reminders: undefined;
  Medical: { petId?: string } | undefined;
  Training: undefined;
  Settings: undefined;
};

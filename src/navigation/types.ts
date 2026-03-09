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

export type MainTabParamList = {
  Home: undefined;
  Activity: NavigatorScreenParams<ActivityStackParamList> | undefined;
  Journal: NavigatorScreenParams<JournalStackParamList> | undefined;
  Feed: undefined;
  Pets: NavigatorScreenParams<PetsStackParamList> | undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Explore: undefined;
  Reminders: undefined;
  Medical: { petId?: string } | undefined;
  Training: undefined;
};


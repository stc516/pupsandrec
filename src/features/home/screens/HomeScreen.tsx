import { Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import DailySummaryCard from '@/components/cards/DailySummaryCard';
import { QuickActionsBar } from '@/components/activity/QuickActionsBar';
import ActivityPreviewCard from '@/components/activity/ActivityPreviewCard';
import { PetSwitcher } from '@/components/pets/PetSwitcher';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore } from '@/state/appStore';
import type { MainTabParamList } from '@/navigation/types';

const todaysBadges = ['Trail Streak', 'Explorer Bonus'];

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const { pets, activePetId } = useAppStore();
  const activePet = pets.find((pet) => pet.id === activePetId) ?? pets[0];

  if (!activePet) {
    return (
      <ScreenContainer>
        <Text className="text-xl font-semibold text-slate-ink">
          Let’s add your first pup!
        </Text>
        <Text className="text-slate-muted">
          Start by creating Bailey or Meiomi so memories have a home.
        </Text>
      </ScreenContainer>
    );
  }

  const quickActions = [
    {
      id: 'photo',
      label: 'Add Photo',
      icon: '📸',
      description: 'Share to feed',
      onPress: () => navigation.navigate('Feed'),
    },
    {
      id: 'walk',
      label: 'Start Walk',
      icon: '🗺️',
      description: 'Track GPS session',
      onPress: () =>
        navigation.navigate('Activity', {
          screen: 'StartWalk',
        }),
    },
    {
      id: 'note',
      label: 'Add Note',
      icon: '📝',
      description: 'Journal entry',
      onPress: () => navigation.navigate('Journal'),
    },
  ];

  return (
    <ScreenContainer scrollable>
      <PetSwitcher />
      <DailySummaryCard pet={activePet} streakDays={4} completedActions={1} remindersDue={1} />
      <QuickActionsBar
        actions={quickActions}
        title="Daily Flow"
        subtitle="Drop a photo, track a walk, or jot a note."
      />
      <SectionHeader
        title="Today’s Activity"
        subtitle={`${activePet.name}'s stats`}
        actionLabel="Open Tracker"
        onActionPress={() => navigation.navigate('Activity')}
      />
      <ActivityPreviewCard
        distance="2.8 mi"
        duration="46 min"
        badgesEarned={todaysBadges}
        nextGoal="Log 3 walks this week for Explorer Lv. 4"
      />
      <SectionHeader
        title="Memory Trail"
        subtitle="Recent highlights"
        actionLabel="Open Diary"
        onActionPress={() => navigation.navigate('Journal')}
      />
      <View className="rounded-card bg-white p-4 shadow-sm">
        <View className="gap-3">
          {todaysBadges.map((badge) => (
            <View
              key={badge}
              className="rounded-2xl border border-slate-border px-4 py-3"
            >
              <Text className="text-sm uppercase text-slate-muted">Highlight</Text>
              <Text className="text-base font-semibold text-slate-ink">{badge}</Text>
              <Text className="text-sm text-slate-muted">Saved to Memory Trail</Text>
            </View>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

export default HomeScreen;



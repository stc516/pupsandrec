import { View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import ActivityPreviewCard from '@/components/activity/ActivityPreviewCard';
import { QuickActionsBar } from '@/components/activity/QuickActionsBar';
import TimelineCard from '@/components/cards/TimelineCard';
import { PetSwitcher } from '@/components/pets/PetSwitcher';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore } from '@/state/appStore';
import type { ActivityStackParamList } from '@/navigation/types';

const walkHistory = [
  {
    id: 'walk-forest',
    petId: 'bailey',
    petName: 'Bailey',
    route: 'Forest Park Loop',
    date: 'Nov 16 · 7:04 AM',
    distance: '3.2 mi',
    duration: '48 min',
    badge: 'Trail Streak',
  },
  {
    id: 'walk-beach',
    petId: 'meiomi',
    petName: 'Meiomi',
    route: 'Magnuson Beach Dash',
    date: 'Nov 15 · 5:42 PM',
    distance: '2.1 mi',
    duration: '36 min',
    badge: 'Explorer Bonus',
  },
];

type Props = NativeStackScreenProps<ActivityStackParamList, 'ActivityOverview'>;

export function ActivityOverviewScreen({ navigation }: Props) {
  const activePet = useAppStore((state) =>
    state.pets.find((pet) => pet.id === state.activePetId),
  );

  const visibleHistory = walkHistory.filter((walk) =>
    activePet ? walk.petId === activePet.id : true,
  );

  const activityActions = [
    {
      id: 'start',
      label: 'Start Walk',
      icon: '🗺️',
      description: 'Live GPS + badges',
      onPress: () => navigation.navigate('StartWalk'),
    },
    {
      id: 'history',
      label: 'History',
      icon: '🕓',
      description: 'Timeline & notes',
      onPress: () => navigation.navigate('ActivityHistory'),
    },
    {
      id: 'log',
      label: 'Manual Log',
      icon: '✍️',
      description: 'Add off-grid walk',
      onPress: () => {},
    },
  ];

  return (
    <ScreenContainer scrollable>
      <PetSwitcher />
      <SectionHeader
        title="Walk Tracker"
        subtitle="Stay on streak"
        actionLabel="History"
        onActionPress={() => navigation.navigate('ActivityHistory')}
      />
      <ActivityPreviewCard
        distance="3.2 mi"
        duration="48 min"
        badgesEarned={visibleHistory.map((walk) => walk.badge)}
        nextGoal="Log 10 miles this week to hit Explorer Lv. 4"
      />
      <QuickActionsBar
        actions={activityActions}
        title="Control Center"
        subtitle="Capture the adventure"
      />
      <SectionHeader
        title={activePet ? `${activePet.name}'s Recent Walks` : 'Recent Walks'}
        subtitle="Auto-syncs to diaries"
      />
      <View className="gap-3">
        {visibleHistory.map((walk) => (
          <TimelineCard
            key={walk.id}
            icon="🥾"
            title={`${walk.distance} · ${walk.duration}`}
            subtitle={`${walk.route}`}
            meta={`${walk.date} · ${walk.petName}`}
            badge={walk.badge}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}

export default ActivityOverviewScreen;



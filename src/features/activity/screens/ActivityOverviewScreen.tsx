import { Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import ActivityPreviewCard from '@/components/activity/ActivityPreviewCard';
import { QuickActionsBar } from '@/components/activity/QuickActionsBar';
import TimelineCard from '@/components/cards/TimelineCard';
import { PetSwitcher } from '@/components/pets/PetSwitcher';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import { useAppStore } from '@/state/appStore';
import type { ActivityStackParamList } from '@/navigation/types';
import type { ActivityLog } from '@/state/appStore';

type Props = NativeStackScreenProps<ActivityStackParamList, 'ActivityOverview'>;

const startOfDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate());

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const filterByLastDays = (items: ActivityLog[], days: number) => {
  const today = startOfDay(new Date()).getTime();
  return items.filter((item) => {
    const day = startOfDay(new Date(item.dateISO)).getTime();
    const diff = (today - day) / (24 * 60 * 60 * 1000);
    return diff >= 0 && diff <= days - 1;
  });
};

export function ActivityOverviewScreen({ navigation }: Props) {
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const petContextMode = useAppStore((state) => state.petContextMode);
  const activities = useAppStore((state) => state.activities);
  const isAllPetsMode = petContextMode === 'all';
  const petNamesById = pets.reduce<Record<string, string>>((acc, pet) => {
    acc[pet.id] = pet.name;
    return acc;
  }, {});
  const activePet = pets.find((pet) => pet.id === activePetId) ?? pets[0];
  const petActivities = activities
    .filter((item) => {
      if (isAllPetsMode) return true;
      if (!activePet) return true;
      return item.petId === activePet.id;
    })
    .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());

  const weekActivities = filterByLastDays(petActivities, 7);
  const thirtyDayActivities = filterByLastDays(petActivities, 30);
  const weekMinutes = weekActivities.reduce((sum, item) => sum + (item.durationMinutes ?? 0), 0);
  const weekDistance = weekActivities.reduce((sum, item) => sum + (item.distanceMi ?? 0), 0);
  const thirtyDayMinutes = thirtyDayActivities.reduce((sum, item) => sum + (item.durationMinutes ?? 0), 0);
  const thirtyDayDistance = thirtyDayActivities.reduce((sum, item) => sum + (item.distanceMi ?? 0), 0);
  const badges = weekActivities.slice(0, 3).map((item) => `${item.type} streak`);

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
      description: 'Timeline & details',
      onPress: () => navigation.navigate('ActivityHistory'),
    },
    {
      id: 'log',
      label: 'Add Entry',
      icon: '✍️',
      description: 'Create or edit entries',
      onPress: () => navigation.navigate('ActivityHistory'),
    },
  ];

  return (
    <ScreenContainer scrollable>
      <AppHeader
        title="Activity"
        subtitle={isAllPetsMode ? 'Combined activity feed' : 'Track walks and sessions'}
      />
      <PetSwitcher />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Action Center</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">Start a live activity</Text>
        <Text className="mt-1 text-sm text-slate-muted">
          Track distance, minutes, and consistency streaks from one place.
        </Text>
        <View className="mt-3 flex-row gap-2">
          <PrimaryButton
            label="Start Activity Now"
            className="flex-1"
            onPress={() => navigation.navigate('StartWalk')}
          />
          <TouchableOpacity
            className="flex-1 rounded-2xl border-2 border-duo-border bg-white px-3 py-3"
            onPress={() => navigation.navigate('ActivityHistory')}
          >
            <Text className="text-center text-sm font-semibold text-slate-ink">View history</Text>
          </TouchableOpacity>
        </View>
      </Card>
      <SectionHeader
        title="Performance Snapshot"
        subtitle="Weekly movement at a glance"
        actionLabel="History"
        onActionPress={() => navigation.navigate('ActivityHistory')}
      />
      <ActivityPreviewCard
        distance={`${weekDistance.toFixed(1)} mi`}
        duration={`${weekMinutes} min`}
        badgesEarned={badges.length > 0 ? badges : []}
        nextGoal="Aim for steady weekly mileage—small wins add up."
      />
      <Card className="border-0">
        <Text className="text-lg font-semibold text-slate-ink">Analytics</Text>
        <View className="mt-3 flex-row gap-3">
          <View className="flex-1 rounded-2xl border-2 border-duo-border bg-duo-card px-3 py-3">
            <Text className="text-xs uppercase text-slate-muted">Weekly</Text>
            <Text className="text-base font-semibold text-slate-ink">
              {weekActivities.length} entries
            </Text>
            <Text className="text-sm text-slate-muted">{weekMinutes} min · {weekDistance.toFixed(1)} mi</Text>
          </View>
          <View className="flex-1 rounded-2xl border-2 border-duo-border bg-duo-card px-3 py-3">
            <Text className="text-xs uppercase text-slate-muted">30-day</Text>
            <Text className="text-base font-semibold text-slate-ink">
              {thirtyDayActivities.length} entries
            </Text>
            <Text className="text-sm text-slate-muted">
              {thirtyDayMinutes} min · {thirtyDayDistance.toFixed(1)} mi
            </Text>
          </View>
        </View>
      </Card>
      <QuickActionsBar
        actions={activityActions}
        title="Control Center"
        subtitle="Capture the adventure"
      />
      <SectionHeader
        title={
          isAllPetsMode
            ? 'All Pets Recent Activity'
            : activePet
              ? `${activePet.name}'s Recent Activity`
              : 'Recent Activity'
        }
        subtitle="Auto-syncs to diaries"
      />
      <View className="gap-3">
        {petActivities.slice(0, 4).map((activity) => (
          <TimelineCard
            key={activity.id}
            icon="🥾"
            title={`${
              isAllPetsMode ? `${petNamesById[activity.petId] ?? 'Pet'} · ` : ''
            }${activity.type.toUpperCase()} · ${activity.durationMinutes ?? 0} min`}
            subtitle={`${(activity.distanceMi ?? 0).toFixed(1)} mi`}
            meta={`${dateLabel(activity.dateISO)}${activity.notes ? ` · ${activity.notes}` : ''}`}
            badge={activity.type}
          />
        ))}
        {petActivities.length === 0 ? (
          <Card>
            <View className="flex-row items-center gap-3">
              <HuskyMascot expression="CURIOUS" size={52} />
              <Text className="flex-1 text-sm text-slate-muted">
                No adventures yet — Bailey's ready when you are!
              </Text>
            </View>
          </Card>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

export default ActivityOverviewScreen;



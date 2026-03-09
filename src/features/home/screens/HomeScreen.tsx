import { Text, TouchableOpacity, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import DailySummaryCard from '@/components/cards/DailySummaryCard';
import { QuickActionsBar } from '@/components/activity/QuickActionsBar';
import ActivityPreviewCard from '@/components/activity/ActivityPreviewCard';
import { PetSwitcher } from '@/components/pets/PetSwitcher';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore } from '@/state/appStore';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';

const todaysBadges = ['Trail Streak', 'Explorer Bonus'];

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const rootNavigation = navigation.getParent<NavigationProp<RootStackParamList>>();
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const petContextMode = useAppStore((state) => state.petContextMode);
  const reminders = useAppStore((state) => state.reminders);
  const activities = useAppStore((state) => state.activities);
  const journalEntries = useAppStore((state) => state.journalEntries);
  const feedPosts = useAppStore((state) => state.feedPosts);
  const onboarding = useAppStore((state) => state.onboarding);
  const dismissOnboarding = useAppStore((state) => state.dismissOnboarding);
  const resumeOnboarding = useAppStore((state) => state.resumeOnboarding);
  const restartOnboarding = useAppStore((state) => state.restartOnboarding);
  const activePet = pets.find((pet) => pet.id === activePetId) ?? pets[0];
  const isAllPetsMode = petContextMode === 'all';
  const petNamesById = pets.reduce<Record<string, string>>((acc, pet) => {
    acc[pet.id] = pet.name;
    return acc;
  }, {});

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

  const petIdsInContext = isAllPetsMode ? pets.map((pet) => pet.id) : [activePet.id];
  const petActivities = activities
    .filter((item) => petIdsInContext.includes(item.petId))
    .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
  const petReminders = reminders
    .filter((item) => petIdsInContext.includes(item.petId))
    .sort((a, b) => new Date(a.dateTimeISO).getTime() - new Date(b.dateTimeISO).getTime());
  const petJournalEntries = journalEntries
    .filter((item) => petIdsInContext.includes(item.petId))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const recentFeedPosts = feedPosts
    .filter((item) => (isAllPetsMode ? true : item.petId === activePet.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const nextReminder = petReminders[0] ?? null;
  const lastActivity = petActivities[0] ?? null;
  const lastJournal = petJournalEntries[0] ?? null;
  const totalWalkMinutes = petActivities.reduce((sum, item) => sum + (item.durationMinutes ?? 0), 0);
  const activityDistance = petActivities.reduce((sum, item) => sum + (item.distanceMi ?? 0), 0);

  const setupChecklist = {
    petAdded: pets.length > 0,
    avatarUploaded: isAllPetsMode ? pets.some((pet) => Boolean(pet.avatar)) : Boolean(activePet.avatar),
    activityLogged: petActivities.length > 0,
    journalWritten: petJournalEntries.length > 0,
    reminderAdded: petReminders.length > 0,
  };
  const completedActions = Object.values(setupChecklist).filter(Boolean).length;
  const onboardingComplete = completedActions >= 4;
  const showIntro = !onboarding.introSeen && !onboarding.dismissed;
  const showChecklistCard = !onboarding.dismissed && !onboardingComplete;

  const formatReminderTime = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  const formatActivityTime = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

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
      label: 'Journal Entry',
      icon: '📝',
      description: 'Journal entry',
      onPress: () => navigation.navigate('Journal'),
    },
  ];

  return (
    <ScreenContainer scrollable>
      <AppHeader
        title="Home"
        subtitle={isAllPetsMode ? 'Pack dashboard across all pets' : `${activePet.name}'s dashboard`}
      />
      <PetSwitcher />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Dashboard</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">
          {isAllPetsMode ? 'Your full pack at a glance' : `Today with ${activePet.name}`}
        </Text>
        <Text className="mt-1 text-sm text-slate-muted">
          Keep momentum with reminders, activities, and quick updates.
        </Text>
        <View className="mt-4 flex-row gap-2">
          <View className="flex-1 rounded-2xl border border-slate-border bg-white px-3 py-3">
            <Text className="text-[11px] uppercase text-slate-muted">Walk time</Text>
            <Text className="text-lg font-semibold text-slate-ink">{totalWalkMinutes} min</Text>
          </View>
          <View className="flex-1 rounded-2xl border border-slate-border bg-white px-3 py-3">
            <Text className="text-[11px] uppercase text-slate-muted">Distance</Text>
            <Text className="text-lg font-semibold text-slate-ink">{activityDistance.toFixed(1)} mi</Text>
          </View>
          <View className="flex-1 rounded-2xl border border-slate-border bg-white px-3 py-3">
            <Text className="text-[11px] uppercase text-slate-muted">Reminders</Text>
            <Text className="text-lg font-semibold text-slate-ink">{petReminders.length}</Text>
          </View>
        </View>
      </Card>
      {showIntro ? (
        <Card>
          <Text className="text-xs uppercase text-slate-muted">Welcome to Pups & Rec</Text>
          <Text className="mt-1 text-lg font-semibold text-slate-ink">
            Track walks, reminders, training, and pet health in one place.
          </Text>
          <Text className="mt-1 text-sm text-slate-muted">
            Start by completing your setup checklist for {isAllPetsMode ? 'your pack' : activePet.name}.
          </Text>
          <View className="mt-3 flex-row gap-2">
            <PrimaryButton label="Get started" className="flex-1" onPress={resumeOnboarding} />
            <TouchableOpacity
              className="flex-1 rounded-2xl border border-slate-border px-3 py-3"
              onPress={dismissOnboarding}
            >
              <Text className="text-center text-sm font-semibold text-slate-ink">Dismiss</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ) : null}
      {!showIntro && (onboarding.dismissed || onboardingComplete) ? (
        <Card>
          <Text className="text-xs text-slate-muted">
            Onboarding {onboardingComplete ? 'complete' : 'dismissed'}.
          </Text>
          <View className="mt-2 flex-row gap-2">
            <TouchableOpacity
              className="rounded-pill border border-slate-border px-3 py-1"
              onPress={restartOnboarding}
            >
              <Text className="text-xs font-semibold text-slate-ink">Restart onboarding</Text>
            </TouchableOpacity>
            {onboarding.dismissed ? (
              <TouchableOpacity
                className="rounded-pill border border-slate-border px-3 py-1"
                onPress={resumeOnboarding}
              >
                <Text className="text-xs font-semibold text-slate-ink">Resume</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </Card>
      ) : null}
      <DailySummaryCard
        pet={activePet}
        streakDays={Math.min(7, petActivities.length + 2)}
        completedActions={completedActions}
        remindersDue={petReminders.length}
      />

      <Card>
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[11px] uppercase tracking-[1.4px] text-slate-muted">Today at a glance</Text>
            <Text className="text-lg font-semibold text-slate-ink">Upcoming + recent moments</Text>
          </View>
          <TouchableOpacity
            className="rounded-pill border border-slate-border bg-white px-3 py-1"
            onPress={() => rootNavigation?.navigate('Reminders')}
          >
            <Text className="text-xs font-semibold text-slate-ink">Open calendar</Text>
          </TouchableOpacity>
        </View>
        <View className="mt-3 gap-2">
          <View className="rounded-2xl border border-slate-border bg-slate-surface px-3 py-3">
            <Text className="text-xs uppercase text-slate-muted">Next reminder</Text>
            <Text className="text-base font-semibold text-slate-ink">
              {nextReminder ? nextReminder.title : 'No reminders yet'}
            </Text>
            <Text className="text-sm text-slate-muted">
              {nextReminder ? formatReminderTime(nextReminder.dateTimeISO) : 'Create one in Reminders'}
            </Text>
          </View>
          <View className="rounded-2xl border border-slate-border bg-slate-surface px-3 py-3">
            <Text className="text-xs uppercase text-slate-muted">Last activity</Text>
            <Text className="text-base font-semibold capitalize text-slate-ink">
              {lastActivity ? lastActivity.type : 'No activity logged'}
            </Text>
            <Text className="text-sm text-slate-muted">
              {lastActivity ? formatActivityTime(lastActivity.dateISO) : 'Start your first activity'}
            </Text>
          </View>
        </View>
        <View className="mt-3 flex-row gap-2">
          <PrimaryButton
            label="Start activity"
            className="flex-1"
            onPress={() => navigation.navigate('Activity')}
          />
          <TouchableOpacity
            className="flex-1 rounded-2xl border border-slate-border bg-white px-3 py-3"
            onPress={() => rootNavigation?.navigate('Explore')}
          >
            <Text className="text-center text-sm font-semibold text-slate-ink">Explore GPS</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <QuickActionsBar
        actions={quickActions}
        title="Daily Flow"
        subtitle="Drop a photo, track a walk, or add a journal entry."
      />
      <Card>
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-xs uppercase text-slate-muted">Today's Training</Text>
            <Text className="text-lg font-semibold text-slate-ink">Focus + recall plan</Text>
            <Text className="text-sm text-slate-muted">Day 2 of 7 · 2 tasks scheduled</Text>
          </View>
          <View className="rounded-pill bg-sky-brand/10 px-3 py-1">
            <Text className="text-xs font-semibold uppercase text-sky-brand">MVP</Text>
          </View>
        </View>
        <View className="mt-3 h-2 rounded-pill bg-slate-surface">
          <View className="h-2 w-1/3 rounded-pill bg-sky-brand" />
        </View>
        <View className="mt-3 gap-1">
          <Text className="text-sm text-slate-ink">• Heel focus — 10 min</Text>
          <Text className="text-sm text-slate-ink">• Recall reps — 12 min</Text>
        </View>
        <PrimaryButton
          label="Continue training"
          className="mt-3"
          onPress={() => rootNavigation?.navigate('Training')}
        />
      </Card>

      {showChecklistCard ? (
        <Card>
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-slate-ink">Setup Checklist</Text>
            <Text className="text-sm font-semibold text-sky-brand">{completedActions}/5 done</Text>
          </View>
          <View className="mt-3 gap-2">
            <Text className="text-sm text-slate-ink">{setupChecklist.petAdded ? '✓' : '○'} Add first pet</Text>
            <Text className="text-sm text-slate-ink">{setupChecklist.avatarUploaded ? '✓' : '○'} Upload avatar</Text>
            <Text className="text-sm text-slate-ink">{setupChecklist.activityLogged ? '✓' : '○'} Log activity</Text>
            <Text className="text-sm text-slate-ink">{setupChecklist.journalWritten ? '✓' : '○'} Write journal</Text>
            <Text className="text-sm text-slate-ink">{setupChecklist.reminderAdded ? '✓' : '○'} Add reminder</Text>
          </View>
          <View className="mt-3 flex-row gap-2">
            <TouchableOpacity
              className="flex-1 rounded-2xl border border-slate-border px-3 py-2"
              onPress={resumeOnboarding}
            >
              <Text className="text-center text-xs font-semibold text-slate-ink">Resume</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-2xl border border-slate-border px-3 py-2"
              onPress={restartOnboarding}
            >
              <Text className="text-center text-xs font-semibold text-slate-ink">Restart</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-2xl border border-slate-border px-3 py-2"
              onPress={dismissOnboarding}
            >
              <Text className="text-center text-xs font-semibold text-slate-ink">Dismiss</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ) : null}

      <SectionHeader
        title="Today’s Activity"
        subtitle={isAllPetsMode ? 'All pets combined stats' : `${activePet.name}'s stats`}
        actionLabel="View activity"
        onActionPress={() => navigation.navigate('Activity')}
      />
      <ActivityPreviewCard
        distance={`${activityDistance.toFixed(1)} mi`}
        duration={`${totalWalkMinutes} min`}
        badgesEarned={todaysBadges}
        nextGoal="Log 3 walks this week for Explorer Lv. 4"
      />

      <SectionHeader
        title="Recent Activity"
        subtitle="Latest sessions"
        actionLabel="View all"
        onActionPress={() => navigation.navigate('Activity', { screen: 'ActivityHistory' })}
      />
      <Card className="border-0">
        <View className="gap-3">
          {petActivities.slice(0, 3).map((item) => (
            <View key={item.id} className="rounded-2xl border border-slate-border px-4 py-3">
              <Text className="text-sm font-semibold capitalize text-slate-ink">
                {isAllPetsMode ? `${petNamesById[item.petId] ?? 'Pet'} · ` : ''}
                {item.type}
              </Text>
              <Text className="text-sm text-slate-muted">{formatActivityTime(item.dateISO)}</Text>
              <Text className="text-sm text-slate-muted">
                {item.durationMinutes ?? 0} min
                {(item.distanceMi ?? 0) > 0 ? ` · ${(item.distanceMi ?? 0).toFixed(1)} mi` : ''}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <SectionHeader
        title="Latest Journal"
        subtitle="Recent highlights"
        actionLabel="View journal"
        onActionPress={() => navigation.navigate('Journal')}
      />
      <Card className="border-0">
        <View className="gap-3">
          {lastJournal ? (
            <View className="rounded-2xl border border-slate-border px-4 py-3">
              <Text className="text-sm uppercase text-slate-muted">Entry</Text>
              <Text className="text-base font-semibold text-slate-ink">{lastJournal.title}</Text>
              <Text className="text-sm text-slate-muted">
                {new Date(lastJournal.timestamp).toLocaleString()}
                {isAllPetsMode ? ` · ${petNamesById[lastJournal.petId] ?? 'Pet'}` : ''}
              </Text>
              <Text className="mt-2 text-sm text-slate-ink">{lastJournal.body}</Text>
            </View>
          ) : (
            <View className="rounded-2xl border border-slate-border px-4 py-3">
              <Text className="text-sm text-slate-muted">No journal entries yet. Create your first journal entry.</Text>
            </View>
          )}
        </View>
      </Card>
      <SectionHeader
        title="Recent Feed"
        subtitle="Community highlights"
        actionLabel="View feed"
        onActionPress={() => navigation.navigate('Feed')}
      />
      <Card className="border-0">
        {recentFeedPosts.length > 0 ? (
          <View className="gap-2">
            {recentFeedPosts.slice(0, 2).map((post) => (
              <View key={post.id} className="rounded-2xl border border-slate-border bg-slate-surface px-3 py-3">
                <Text className="text-sm font-semibold text-slate-ink">
                  {isAllPetsMode ? `${petNamesById[post.petId ?? ''] ?? 'Pack'} · ` : ''}
                  {post.caption}
                </Text>
                <Text className="mt-1 text-xs text-slate-muted">
                  {new Date(post.createdAt).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text className="text-sm text-slate-muted">
            See the latest shared moments from your pack in Feed.
          </Text>
        )}
      </Card>
    </ScreenContainer>
  );
}

export default HomeScreen;



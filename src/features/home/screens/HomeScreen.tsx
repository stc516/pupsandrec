import { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { shadowLift } from '@/theme/shadows';
import { Defs, LinearGradient, RadialGradient, Rect, Stop, Svg } from 'react-native-svg';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { QuickActionsBar } from '@/components/activity/QuickActionsBar';
import ActivityPreviewCard from '@/components/activity/ActivityPreviewCard';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore, type ActivityType } from '@/state/appStore';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { HuskyBobbingMascot } from '@/components/mascot/HuskyBobbingMascot';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import { BaileyMascot, type BaileyPose } from '@/components/mascot/BaileyMascot';
import { PetAvatar } from '@/components/pets/PetAvatar';
import { uploadPetAvatar } from '@/services/pets';

// Dog selector tile layout constants.
// TILE_H_PADDING = 16px screen × 2 + 20px card × 2 = 72px total horizontal space consumed.
const TILE_H_PADDING = 72;
const TILE_GAP = 8;

const STAT_LEFT_BORDER = [
  'border-l-bailey-blue',
  'border-l-orange-brand',
  'border-l-brand-green',
] as const;

function getActivityRowBorderClass(type: ActivityType): string {
  if (type === 'walk' || type === 'park') return 'border-l-bailey-blue';
  if (type === 'play') return 'border-l-orange-brand';
  return 'border-l-brand-green';
}

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const rootNavigation = navigation.getParent<NavigationProp<RootStackParamList>>();
  const authUser = useAppStore((state) => state.authUser);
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
  const setActivePet = useAppStore((state) => state.setActivePet);
  const setAllPetsMode = useAppStore((state) => state.setAllPetsMode);
  const upsertPet = useAppStore((state) => state.upsertPet);
  const [uploadingAvatarPetId, setUploadingAvatarPetId] = useState<string | null>(null);
  const streak = useAppStore((state) => state.streak);
  const activePet = pets.find((pet) => pet.id === activePetId) ?? pets[0];
  const { width } = useWindowDimensions();

  const isAllPetsMode = petContextMode === 'all';
  const petNamesById = pets.reduce<Record<string, string>>((acc, pet) => {
    acc[pet.id] = pet.name;
    return acc;
  }, {});

  if (!activePet) {
    return (
      <ScreenContainer>
        <Text className="text-xl font-semibold text-slate-ink">
          Let's add your first pup!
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
  const showChecklistCard = !onboarding.dismissed && !onboardingComplete;

  const displayName =
    authUser?.email?.split('@')[0]?.trim() && authUser.email
      ? authUser.email.split('@')[0]
      : 'friend';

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

  const localDayKey = (iso: string) => {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const todayLocalKey = (() => {
    const n = new Date();
    const y = n.getFullYear();
    const m = String(n.getMonth() + 1).padStart(2, '0');
    const day = String(n.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  })();

  const hasActivityToday = petActivities.some((a) => localDayKey(a.dateISO) === todayLocalKey);
  const walkLikeActivities = petActivities.filter((a) => a.type === 'walk' || a.type === 'park');
  const refForGap = walkLikeActivities[0] ?? petActivities[0];
  let daysSinceLastWalk = 0;
  if (refForGap) {
    const refDay = new Date(refForGap.dateISO);
    const startToday = new Date();
    startToday.setHours(0, 0, 0, 0);
    const startRef = new Date(refDay.getFullYear(), refDay.getMonth(), refDay.getDate());
    daysSinceLastWalk = Math.round((startToday.getTime() - startRef.getTime()) / 86400000);
  }

  // ── Bailey pose selection ─────────────────────────────────────────────────
  const currentHour = new Date().getHours();
  let baileyPose: BaileyPose;
  if (daysSinceLastWalk >= 2) {
    baileyPose = 'sad';
  } else if (streak.currentStreak > 0 && hasActivityToday) {
    baileyPose = 'celebration';
  } else if (streak.currentStreak > 0 && !hasActivityToday && currentHour >= 19) {
    baileyPose = 'guilt';
  } else if (streak.currentStreak > 0 && !hasActivityToday) {
    baileyPose = 'leash';
  } else {
    baileyPose = 'running';
  }

  const firstPetName = pets[0]?.name?.trim();
  const petTail = firstPetName ? `, ${firstPetName}` : '';

  let heroSubline: string;
  if (petActivities.length === 0) {
    heroSubline = firstPetName
      ? `👋 Ready for your first walk, ${firstPetName}? Let's go.`
      : "👋 Ready for your first walk? Let's go.";
  } else if (daysSinceLastWalk >= 2) {
    heroSubline = `😴 ${daysSinceLastWalk} days since last walk. Time to move${petTail}.`;
  } else if (streak.currentStreak > 0 && hasActivityToday) {
    heroSubline = `🔥 ${streak.currentStreak} day streak! Keep it going${petTail}.`;
  } else if (streak.currentStreak > 0) {
    heroSubline = `⏰ Day ${streak.currentStreak} streak at risk. Don't stop now${petTail}.`;
  } else {
    heroSubline = `Let's log something today${petTail}.`;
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
        rootNavigation?.navigate('Activity', {
          screen: 'StartWalk',
        }),
    },
    {
      id: 'note',
      label: 'Journal Entry',
      icon: '📝',
      description: 'Journal entry',
      onPress: () => rootNavigation?.navigate('Journal'),
    },
  ];

  // ── Dog tile dimensions ────────────────────────────────────────────────────
  const dogCount = pets.length;
  const tileWidth =
    dogCount <= 3
      ? (width - TILE_H_PADDING - TILE_GAP * Math.max(0, dogCount - 1)) / dogCount
      : 100;
  const avatarSize = Math.min(48, Math.round(tileWidth * 0.44));
  const isScrollable = dogCount >= 4;

  const handleAvatarPress = async (petId: string) => {
    if (!authUser?.id) return;
    setUploadingAvatarPetId(petId);
    try {
      const updated = await uploadPetAvatar(authUser.id, petId);
      upsertPet(updated);
    } catch {
      // E_PICKER_CANCELLED means user backed out — no error needed
    } finally {
      setUploadingAvatarPetId(null);
    }
  };

  // ── Dog selector tiles ─────────────────────────────────────────────────────
  const dogTiles = pets.map((pet) => {
    const isActive = petContextMode === 'single' && pet.id === activePetId;
    return (
      <TouchableOpacity
        key={pet.id}
        onPress={() => setActivePet(pet.id)}
        activeOpacity={0.85}
        style={{
          width: tileWidth,
          paddingVertical: 10,
          paddingHorizontal: 8,
          borderRadius: 16,
          borderWidth: isActive ? 2 : 1.5,
          borderColor: isActive ? '#FF6B3D' : '#E5E7EB',
          backgroundColor: isActive ? '#FFF5F0' : '#FFFFFF',
          alignItems: 'center',
        }}
      >
        <PetAvatar
          pet={pet}
          size={avatarSize}
          borderRadius={avatarSize / 2}
          onPress={() => handleAvatarPress(pet.id)}
          uploading={uploadingAvatarPetId === pet.id}
        />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          className="font-fredoka"
          style={{
            marginTop: 6,
            fontSize: 14,
            color: isActive ? '#FF6B3D' : '#374151',
            textAlign: 'center',
            width: '100%',
          }}
        >
          {pet.name}
        </Text>
        {streak.currentStreak > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3, gap: 2 }}>
            <Text style={{ fontSize: 10 }}>🔥</Text>
            <Text
              className="font-nunito-heavy"
              style={{ fontSize: 11, color: '#9CA3AF' }}
            >
              {streak.currentStreak}
            </Text>
          </View>
        ) : null}
      </TouchableOpacity>
    );
  });

  return (
    <ScreenContainer scrollable>
      <View pointerEvents="none" className="absolute inset-0">
        <Svg width="100%" height="100%" viewBox="0 0 375 812" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <RadialGradient id="homeRadial" cx="50%" cy="0%" r="85%">
              <Stop offset="0%" stopColor="#FFF9F0" stopOpacity={1} />
              <Stop offset="100%" stopColor="#FFF0E0" stopOpacity={1} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="375" height="812" fill="url(#homeRadial)" />
        </Svg>
      </View>
      <AppHeader
        title="PackStride"
        rightAction={{
          label: '⚙️',
          onPress: () => rootNavigation?.navigate('Settings'),
        }}
      />
      <View
        className="relative mb-4 min-h-[132px] overflow-hidden rounded-3xl"
        style={shadowLift}
      >
        <View pointerEvents="none" className="absolute inset-0 min-h-[132px]">
          <Svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="heroHeroGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#2C3E6B" stopOpacity={1} />
                <Stop offset="100%" stopColor="#1A2744" stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="400" height="200" rx="24" fill="url(#heroHeroGrad)" />
          </Svg>
        </View>

        <View className="relative min-h-[132px] px-5 pb-5 pt-4">
          <View
            pointerEvents="none"
            className="absolute bottom-0 right-0 h-36 w-36 rounded-full bg-white/22"
            style={{ transform: [{ translateX: 28 }, { translateY: 14 }] }}
          />
          <View className="pr-24">
            <Text className="font-fredoka text-[22px] leading-7 text-white">
              Good morning, {displayName}! 👋
            </Text>
            <Text className="mt-2 font-nunito text-[15px] leading-5 text-white/80">{heroSubline}</Text>
            <View className="mt-3 flex-row items-center gap-1.5 self-start rounded-full border border-white/25 bg-white/10 px-3 py-1">
              <Text className="text-sm">🔥</Text>
              <Text className="font-nunito text-xs text-white/90">
                {streak.currentStreak} day streak
              </Text>
            </View>
          </View>
          <View className="pointer-events-none absolute bottom-1 right-0 z-10">
            <BaileyMascot pose={baileyPose} size={92} />
          </View>
        </View>
      </View>

      {/* Find a Trail shortcut */}
      <TouchableOpacity
        onPress={() => navigation.navigate('Explore')}
        activeOpacity={0.85}
        style={{
          borderWidth: 2,
          borderColor: '#FF6B3D',
          borderRadius: 16,
          paddingVertical: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#FF6B3D',
            fontWeight: '700',
            fontSize: 15,
            fontFamily: 'Nunito_800ExtraBold',
          }}
        >
          🗺️ Find a Trail
        </Text>
      </TouchableOpacity>

      {pets.length > 0 ? (
        <Card className="mb-4 overflow-visible p-5">
          {/* Header row: label left, "All" pill right */}
          <View className="flex-row items-center justify-between">
            <Text className="font-nunito-heavy text-[10px] uppercase tracking-[2.5px] text-orange-brand/90">
              Today&apos;s pack
            </Text>
            <TouchableOpacity
              onPress={setAllPetsMode}
              activeOpacity={0.8}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 4,
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: isAllPetsMode ? '#FF6B3D' : '#E5E7EB',
                backgroundColor: isAllPetsMode ? '#FFF5F0' : '#FFFFFF',
              }}
            >
              <Text
                className="font-nunito-heavy"
                style={{ fontSize: 12, color: isAllPetsMode ? '#FF6B3D' : '#6B7280' }}
              >
                All
              </Text>
            </TouchableOpacity>
          </View>

          <View className="mt-1 flex-row items-center gap-2">
            <Text className="font-fredoka text-2xl leading-8 text-ink">Who are you logging for?</Text>
            <Text className="text-xl" accessibilityLabel="">✨</Text>
          </View>

          {/* Tiles: flex row for ≤3 dogs, horizontal scroll for 4+ */}
          {isScrollable ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 12 }}
              contentContainerStyle={{ flexDirection: 'row', gap: TILE_GAP, paddingRight: 4 }}
            >
              {dogTiles}
            </ScrollView>
          ) : (
            <View style={{ marginTop: 12, flexDirection: 'row', gap: TILE_GAP }}>
              {dogTiles}
            </View>
          )}

          <PrimaryButton
            label="+ Log today's activity"
            className="mt-4"
            onPress={() =>
              rootNavigation?.navigate('Activity', {
                screen: 'StartWalk',
              })
            }
          />
        </Card>
      ) : null}

      <Card>
        <Text className="font-nunito-heavy text-[11px] tracking-[1.5px] text-brand-night">
          {"TODAY'S SUMMARY"}
        </Text>
        <View className="mt-3 flex-row gap-2">
          {[
            {
              label: 'Walk time',
              value: `${totalWalkMinutes} min`,
              statIndex: 0,
            },
            {
              label: 'Distance',
              value: `${activityDistance.toFixed(1)} mi`,
              statIndex: 1,
            },
            {
              label: 'Reminders',
              value: `${petReminders.length}`,
              statIndex: 2,
            },
          ].map((stat) => {
            const borderClass = STAT_LEFT_BORDER[stat.statIndex];
            return (
              <View key={stat.label} className="flex-1">
                <View className={`flex-1 rounded-2xl bg-surface p-3 border-l-[3px] ${borderClass}`}>
                  <Text className="font-nunito-heavy text-[10px] uppercase text-muted">{stat.label}</Text>
                  <Text className="mt-0.5 font-nunito-heavy text-lg text-ink">{stat.value}</Text>
                </View>
              </View>
            );
          })}
        </View>
        <View className="mt-3 flex-row items-center justify-between rounded-2xl bg-surface px-3 py-2">
          <View className="flex-1 pr-3">
            <Text className="font-nunito-heavy text-[10px] uppercase text-muted">Mental play</Text>
            <Text className="mt-1 font-nunito text-[13px] text-subtle">
              Kickstart {isAllPetsMode ? "your pack's" : `${activePet.name}'s`} day with a quick brain game.
            </Text>
          </View>
          <TouchableOpacity
            className="rounded-full bg-orange-brand px-[18px] py-2.5 shadow-md shadow-orange-brand/30"
            onPress={() => rootNavigation?.navigate('Training')}
            activeOpacity={0.92}
          >
            <Text className="font-nunito-heavy text-[13px] text-white">Start</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <QuickActionsBar
        actions={quickActions}
        title="Quick actions"
        subtitle="Start a walk, log a memory, or open your calendar."
      />

      <Card>
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="font-nunito-heavy text-[11px] uppercase text-muted">Today at a glance</Text>
            <Text className="font-fredoka text-lg text-ink">Upcoming + recent moments</Text>
          </View>
          <TouchableOpacity
            className="rounded-pill border-[1.5px] border-orange-brand bg-white px-3 py-1"
            onPress={() => rootNavigation?.navigate('Reminders')}
          >
            <Text className="font-nunito-heavy text-xs text-orange-brand">Open calendar</Text>
          </TouchableOpacity>
        </View>
        <View className="mt-3 gap-2">
          <View className="rounded-2xl border-0 bg-surface px-3 py-3">
            <Text className="font-nunito text-xs uppercase text-muted">Next reminder</Text>
            <Text className="font-fredoka text-base text-ink">
              {nextReminder ? nextReminder.title : 'No reminders yet'}
            </Text>
            <Text className="font-nunito text-sm text-muted">
              {nextReminder ? formatReminderTime(nextReminder.dateTimeISO) : 'Create one in Reminders'}
            </Text>
          </View>
          <View className="rounded-2xl border-0 bg-surface px-3 py-3">
            <Text className="font-nunito text-xs uppercase text-muted">Last activity</Text>
            <Text className="font-fredoka text-base capitalize text-ink">
              {lastActivity ? lastActivity.type : 'No activity logged'}
            </Text>
            <Text className="font-nunito text-sm text-muted">
              {lastActivity ? formatActivityTime(lastActivity.dateISO) : 'Start your first activity'}
            </Text>
          </View>
        </View>
        <View className="mt-3 flex-row gap-2">
          <PrimaryButton
            label="Start activity"
            className="flex-1"
            onPress={() => rootNavigation?.navigate('Activity')}
          />
          <TouchableOpacity
            className="flex-1 rounded-2xl border-[1.5px] border-ink bg-white px-3 py-3"
            onPress={() => navigation.navigate('Explore')}
          >
            <Text className="text-center font-nunito-heavy text-sm text-ink">Explore GPS</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <Card>
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="font-nunito-heavy text-xs uppercase text-muted">{"Today's Training"}</Text>
            <Text className="font-fredoka text-lg text-ink">Focus + recall plan</Text>
            <Text className="font-nunito text-sm text-muted">Day 2 of 7 · 2 tasks scheduled</Text>
          </View>
          <View className="rounded-pill bg-bailey-mist px-3 py-1">
            <Text className="font-nunito-heavy text-xs uppercase text-bailey-dark">MVP</Text>
          </View>
        </View>
        <View className="mt-3 h-2 rounded-pill bg-surface">
          <View className="h-2 w-1/3 rounded-pill bg-bailey-blue" />
        </View>
        <View className="mt-3 gap-1">
          <Text className="font-nunito text-[13px] text-ink">• Heel focus — 10 min</Text>
          <Text className="font-nunito text-[13px] text-ink">• Recall reps — 12 min</Text>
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
            <Text className="font-fredoka text-xl text-ink">Setup Checklist</Text>
            <Text className="font-fredoka text-sm text-orange-brand">{completedActions}/5 done</Text>
          </View>
          <View className="mt-3 items-center">
            <HuskyBobbingMascot expression="HAPPY" size={70} amplitudePx={4} durationMs={3000} />
          </View>
          <View className="mt-3 gap-2">
            <Text
              className={`text-sm ${setupChecklist.petAdded ? 'font-nunito-heavy text-brand-green' : 'font-nunito text-muted'}`}
            >
              {setupChecklist.petAdded ? '✓' : '○'} Add first pet
            </Text>
            <Text
              className={`text-sm ${setupChecklist.avatarUploaded ? 'font-nunito-heavy text-brand-green' : 'font-nunito text-muted'}`}
            >
              {setupChecklist.avatarUploaded ? '✓' : '○'} Upload avatar
            </Text>
            <Text
              className={`text-sm ${setupChecklist.activityLogged ? 'font-nunito-heavy text-brand-green' : 'font-nunito text-muted'}`}
            >
              {setupChecklist.activityLogged ? '✓' : '○'} Log activity
            </Text>
            <Text
              className={`text-sm ${setupChecklist.journalWritten ? 'font-nunito-heavy text-brand-green' : 'font-nunito text-muted'}`}
            >
              {setupChecklist.journalWritten ? '✓' : '○'} Write journal
            </Text>
            <Text
              className={`text-sm ${setupChecklist.reminderAdded ? 'font-nunito-heavy text-brand-green' : 'font-nunito text-muted'}`}
            >
              {setupChecklist.reminderAdded ? '✓' : '○'} Add reminder
            </Text>
          </View>
          <View className="mt-3 flex-row gap-2">
            <TouchableOpacity
              className="flex-1 rounded-2xl border-[1.5px] border-surface px-3 py-2"
              onPress={resumeOnboarding}
            >
              <Text className="text-center font-nunito-heavy text-[11px] text-ink">Resume</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-2xl border-[1.5px] border-surface px-3 py-2"
              onPress={restartOnboarding}
            >
              <Text className="text-center font-nunito-heavy text-[11px] text-ink">Restart</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-2xl border-[1.5px] border-surface px-3 py-2"
              onPress={dismissOnboarding}
            >
              <Text className="text-center font-nunito-heavy text-[11px] text-ink">Dismiss</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ) : null}

      <SectionHeader
        title="Today's Activity"
        subtitle={isAllPetsMode ? 'All pets combined stats' : `${activePet.name}'s stats`}
        actionLabel="View activity"
        onActionPress={() => rootNavigation?.navigate('Activity')}
      />
      <ActivityPreviewCard
        distance={`${activityDistance.toFixed(1)} mi`}
        duration={`${totalWalkMinutes} min`}
        badgesEarned={[]}
        nextGoal="Aim for three walks this week—consistency matters more than scores."
      />

      <SectionHeader
        title="Recent Activity"
        subtitle="Latest sessions"
        actionLabel="View all"
        onActionPress={() => rootNavigation?.navigate('Activity', { screen: 'ActivityHistory' })}
      />
      <Card>
        <View className="gap-3">
          {petActivities.slice(0, 3).map((item) => (
            <View
              key={item.id}
              className={`rounded-2xl border-2 border-duo-border/60 bg-white px-3.5 py-3 shadow-sm border-l-[3px] ${getActivityRowBorderClass(item.type)}`}
            >
              <Text className="font-nunito-heavy text-[15px] capitalize text-ink">
                {isAllPetsMode ? `${petNamesById[item.petId] ?? 'Pet'} · ` : ''}
                {item.type}
              </Text>
              <Text className="font-nunito text-xs text-muted">{formatActivityTime(item.dateISO)}</Text>
              <Text className="font-nunito text-xs text-muted">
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
        onActionPress={() => rootNavigation?.navigate('Journal')}
      />
      <Card>
        <View className="gap-3">
          {lastJournal ? (
            <View className="rounded-2xl border-2 border-duo-border px-4 py-3">
              <Text className="font-nunito-heavy text-xs uppercase text-muted">Entry</Text>
              <Text className="font-fredoka text-base text-ink">{lastJournal.title}</Text>
              <Text className="font-nunito text-sm text-muted">
                {new Date(lastJournal.timestamp).toLocaleString()}
                {isAllPetsMode ? ` · ${petNamesById[lastJournal.petId] ?? 'Pet'}` : ''}
              </Text>
              <Text className="mt-2 font-nunito text-[13px] text-subtle">{lastJournal.body}</Text>
            </View>
          ) : (
            <View className="rounded-2xl bg-cream px-4 py-3">
              <View className="flex-row items-center gap-3">
                <HuskyBobbingMascot expression="CURIOUS" size={44} amplitudePx={2} durationMs={2600} />
                <Text className="flex-1 font-nunito text-[13px] text-muted">
                  No adventures yet — Bailey's ready when you are!
                </Text>
              </View>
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
      <Card>
        {recentFeedPosts.length > 0 ? (
          <View className="gap-2">
            {recentFeedPosts.slice(0, 2).map((post) => (
              <View key={post.id} className="rounded-2xl bg-duo-card px-3 py-3">
                <Text className="font-nunito-heavy text-[13px] text-ink">
                  {isAllPetsMode ? `${petNamesById[post.petId ?? ''] ?? 'Pack'} · ` : ''}
                  {post.caption}
                </Text>
                <Text className="mt-1 font-nunito text-[11px] text-muted">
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

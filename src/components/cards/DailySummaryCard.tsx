import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import type { PetProfile } from '@/types/pet';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import { PetAvatar } from '@/components/pets/PetAvatar';

type DailySummaryCardProps = {
  pet: PetProfile;
  streakDays?: number;
  completedActions?: number;
  remindersDue?: number;
};

export function DailySummaryCard({
  pet,
  streakDays = 4,
  completedActions = 2,
  remindersDue = 1,
}: DailySummaryCardProps) {
  const isActiveStreak = streakDays > 0;
  const pulseScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isActiveStreak) return;

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.07,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    return () => pulseScale.stopAnimation();
  }, [isActiveStreak, pulseScale]);

  const streakExpression = useMemo(() => (isActiveStreak ? 'EXCITED' : 'SAD'), [isActiveStreak]);

  return (
    <View className="rounded-duo-lg border-2 border-duo-border bg-white p-4 shadow-sm">
      <View className="flex-row items-center gap-4">
        <PetAvatar pet={pet} size={64} borderRadius={16} />
        <View className="flex-1">
          <Text className="text-sm uppercase text-slate-muted">Today with</Text>
          <Text className="text-2xl font-semibold text-slate-ink">{pet.name}</Text>
          <Text className="text-slate-muted">{pet.title}</Text>
        </View>
        <View className="items-end rounded-2xl bg-sky-brand/10 px-3 py-2">
          <Text className="text-xs uppercase text-slate-muted">Points</Text>
          <Text className="text-2xl font-bold text-sky-brand">{pet.points}</Text>
        </View>
      </View>

      <View className="mt-4 flex-row justify-between rounded-2xl bg-duo-card px-4 py-3">
        <View className="flex-1">
          <Text className="text-xs uppercase text-slate-muted">Streak</Text>
          <View className="mt-1 flex-row items-center gap-2">
            <HuskyMascot expression={streakExpression} size={42} />
            <Animated.View style={{ transform: [{ scale: pulseScale }] }}>
              <Text className="text-base font-bold text-[#FF6B3D]">
                🔥 {streakDays}
              </Text>
            </Animated.View>
          </View>
        </View>
        <View className="flex-1">
          <Text className="text-xs uppercase text-slate-muted">Actions</Text>
          <Text className="text-base font-semibold text-slate-ink">
            {completedActions}/3 done
          </Text>
        </View>
        <View className="flex-1 items-end">
          <Text className="text-xs uppercase text-slate-muted">Reminders</Text>
          <Text className="text-base font-semibold text-slate-ink">
            {remindersDue} due
          </Text>
        </View>
      </View>
    </View>
  );
}

export default DailySummaryCard;



import React from 'react';
import { Text, View } from 'react-native';

type ActivityPreviewCardProps = {
  distance: string;
  duration: string;
  badgesEarned: string[];
  nextGoal: string;
};

export function ActivityPreviewCard({
  distance,
  duration,
  badgesEarned,
  nextGoal,
}: ActivityPreviewCardProps) {
  const hasBadges = badgesEarned.length > 0;

  return (
    <View className="relative mb-3 rounded-3xl border-2 border-duo-border bg-white p-4 shadow-sm">
      <Text className="font-nunito-heavy text-xs uppercase tracking-wide text-muted">At a glance</Text>
      <Text className="mt-1 font-fredoka text-lg text-ink">Today&apos;s movement</Text>
      <View className="mt-3 flex-row justify-between rounded-2xl bg-surface px-3 py-3">
        <View className="flex-1">
          <Text className="font-nunito text-[10px] uppercase text-muted">Distance</Text>
          <Text className="mt-0.5 font-fredoka text-xl text-ink">{distance}</Text>
        </View>
        <View className="flex-1">
          <Text className="font-nunito text-[10px] uppercase text-muted">Duration</Text>
          <Text className="mt-0.5 font-fredoka text-xl text-ink">{duration}</Text>
        </View>
        <View className="flex-1 items-end">
          <Text className="font-nunito text-[10px] uppercase text-muted">Highlights</Text>
          <Text className="mt-0.5 font-nunito-heavy text-base text-ink">{hasBadges ? badgesEarned.length : '—'}</Text>
        </View>
      </View>

      <View className="mt-4 rounded-2xl border-2 border-duo-border bg-cream/40 px-4 py-3">
        <Text className="font-nunito text-[10px] uppercase tracking-wide text-muted">This week</Text>
        <Text className="mt-1 font-nunito text-[15px] leading-5 text-ink">{nextGoal}</Text>
        {hasBadges ? (
          <Text className="mt-2 font-nunito text-xs text-muted">{badgesEarned.join(' · ')}</Text>
        ) : null}
      </View>
    </View>
  );
}

export default ActivityPreviewCard;

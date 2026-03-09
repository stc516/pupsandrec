import { Image, Text, View } from 'react-native';
import type { PetProfile } from '@/types/pet';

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
  return (
    <View className="rounded-card border border-slate-border bg-white p-4 shadow-sm">
      <View className="flex-row items-center gap-4">
        <Image source={{ uri: pet.avatar }} className="h-16 w-16 rounded-2xl" />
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

      <View className="mt-4 flex-row justify-between rounded-2xl bg-slate-surface px-4 py-3">
        <View className="flex-1">
          <Text className="text-xs uppercase text-slate-muted">Streak</Text>
          <Text className="text-base font-semibold text-slate-ink">
            {streakDays} days
          </Text>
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



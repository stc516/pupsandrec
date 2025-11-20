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
    <View className="rounded-card bg-white p-4 shadow-lg">
      <View className="flex-row items-center gap-4">
        <Image source={{ uri: pet.avatar }} className="h-16 w-16 rounded-2xl" />
        <View className="flex-1">
          <Text className="text-sm uppercase text-slate-muted">Today with</Text>
          <Text className="text-2xl font-semibold text-slate-ink">{pet.name}</Text>
          <Text className="text-slate-muted">{pet.title}</Text>
        </View>
        <View className="items-end">
          <Text className="text-xs uppercase text-slate-muted">Points</Text>
          <Text className="text-2xl font-bold text-sky-brand">{pet.points}</Text>
        </View>
      </View>

      <View className="mt-4 flex-row justify-between rounded-2xl bg-slate-surface px-4 py-3">
        <View>
          <Text className="text-xs uppercase text-slate-muted">Streak</Text>
          <Text className="text-base font-semibold text-slate-ink">
            {streakDays} days
          </Text>
        </View>
        <View>
          <Text className="text-xs uppercase text-slate-muted">Actions</Text>
          <Text className="text-base font-semibold text-slate-ink">
            {completedActions}/3 done
          </Text>
        </View>
        <View>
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



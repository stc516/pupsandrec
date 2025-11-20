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
  return (
    <View className="rounded-card bg-white p-4 shadow-sm">
      <Text className="text-lg font-semibold text-slate-ink">Today’s Activity</Text>
      <View className="mt-3 flex-row justify-between">
        <View>
          <Text className="text-xs uppercase text-slate-muted">Distance</Text>
          <Text className="text-2xl font-bold text-slate-ink">{distance}</Text>
        </View>
        <View>
          <Text className="text-xs uppercase text-slate-muted">Duration</Text>
          <Text className="text-2xl font-bold text-slate-ink">{duration}</Text>
        </View>
        <View>
          <Text className="text-xs uppercase text-slate-muted">Badges</Text>
          <Text className="text-2xl font-bold text-slate-ink">
            {badgesEarned.length}
          </Text>
        </View>
      </View>

      <View className="mt-4 rounded-2xl bg-slate-surface px-4 py-3">
        <Text className="text-sm uppercase text-slate-muted">Next goal</Text>
        <Text className="text-base font-semibold text-slate-ink">{nextGoal}</Text>
        <Text className="text-sm text-slate-muted">
          Badges: {badgesEarned.join(', ')}
        </Text>
      </View>
    </View>
  );
}

export default ActivityPreviewCard;



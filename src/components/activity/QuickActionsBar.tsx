import { Text, TouchableOpacity, View } from 'react-native';

type QuickAction = {
  id: string;
  label: string;
  icon: string;
  description: string;
  onPress?: () => void;
};

type QuickActionsBarProps = {
  actions: QuickAction[];
  title?: string;
  subtitle?: string;
};

export function QuickActionsBar({
  actions,
  title = 'Quick Actions',
  subtitle,
}: QuickActionsBarProps) {
  return (
    <View className="rounded-card bg-white p-4 shadow-sm">
      <Text className="text-lg font-semibold text-slate-ink">{title}</Text>
      {subtitle ? (
        <Text className="text-sm text-slate-muted">{subtitle}</Text>
      ) : null}
      <View className="mt-3 flex-row justify-between gap-3">
        {actions.map((action) => (
          <TouchableOpacity
            key={action.id}
            className="flex-1 rounded-2xl border border-slate-border px-3 py-4"
            onPress={action.onPress}
            activeOpacity={0.8}
          >
            <Text className="text-3xl">{action.icon}</Text>
            <Text className="mt-2 text-base font-semibold text-slate-ink">
              {action.label}
            </Text>
            <Text className="text-sm text-slate-muted">{action.description}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export default QuickActionsBar;



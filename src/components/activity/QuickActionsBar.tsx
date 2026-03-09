import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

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
    <View className="rounded-card border border-slate-border bg-white p-4 shadow-sm">
      <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-slate-muted">Quick Actions</Text>
      <Text className="mt-1 text-lg font-semibold text-slate-ink">{title}</Text>
      {subtitle ? (
        <Text className="mt-1 text-sm text-slate-muted">{subtitle}</Text>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingRight: 8 }}
        className="mt-3"
      >
        {actions.map((action) => (
          <TouchableOpacity
            key={action.id}
            className="w-[165px] rounded-2xl border border-slate-border bg-slate-surface/60 px-3 py-4"
            onPress={action.onPress}
            activeOpacity={0.8}
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-white">
              <Text className="text-2xl">{action.icon}</Text>
            </View>
            <Text className="mt-2 text-base font-semibold text-slate-ink">
              {action.label}
            </Text>
            <Text className="mt-1 text-sm leading-5 text-slate-muted">{action.description}</Text>
            <Text className="mt-2 text-xs font-semibold uppercase tracking-wide text-sky-brand">Open</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

export default QuickActionsBar;



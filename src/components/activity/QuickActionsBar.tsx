import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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

const iconBoxTint: Record<string, string> = {
  photo: '#EBF7FE',
  walk: '#FFF0E0',
  note: '#F0FFF4',
};

export function QuickActionsBar({
  actions,
  title = 'Quick Actions',
  subtitle,
}: QuickActionsBarProps) {
  return (
    <View className="rounded-duo-lg border-2 border-duo-border bg-white p-4 shadow-sm">
      <Text className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-[#1A1F3A]">
        🐾 QUICK ACTIONS
      </Text>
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
            style={styles.pill}
            onPress={action.onPress}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.iconBox,
                { backgroundColor: iconBoxTint[action.id] ?? '#F2F2F2' },
              ]}
            >
              <Text className="text-2xl">{action.icon}</Text>
            </View>
            <Text style={styles.label}>{action.label}</Text>
            <Text style={styles.description}>{action.description}</Text>
            <Text className="mt-2 text-xs font-semibold uppercase tracking-wide text-sky-brand">Open</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

export default QuickActionsBar;

const styles = StyleSheet.create({
  pill: {
    width: 165,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#F2F2F2',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  iconBox: {
    height: 40,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  label: {
    marginTop: 8,
    fontSize: 12,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#1C1C1C',
  },
  description: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Nunito_700Bold',
    color: '#999999',
  },
});

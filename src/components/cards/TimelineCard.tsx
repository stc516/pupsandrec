import { ReactNode } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

type TimelineCardProps = {
  icon?: string;
  accentColor?: string;
  title: string;
  subtitle: string;
  meta?: string;
  badge?: string;
  children?: ReactNode;
  onPress?: () => void;
};

export function TimelineCard({
  icon,
  accentColor = '#dbeafe',
  title,
  subtitle,
  meta,
  badge,
  children,
  onPress,
}: TimelineCardProps) {
  const CardContent = (
    <View className="rounded-card border border-slate-border bg-white p-4 shadow-sm">
      <View className="flex-row items-start gap-3">
        {icon ? (
          <View
            className="h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: accentColor }}
          >
            <Text className="text-2xl">{icon}</Text>
          </View>
        ) : null}
        <View className="flex-1 gap-1">
          <Text className="text-base font-semibold text-slate-ink">{title}</Text>
          <Text className="text-sm text-slate-muted">{subtitle}</Text>
          {meta ? (
            <View className="mt-2 rounded-2xl bg-slate-surface px-3 py-2">
              <Text className="text-sm text-slate-muted">{meta}</Text>
            </View>
          ) : null}
        </View>
        <View className="items-end gap-2">
          {badge ? (
            <Text className="rounded-pill bg-slate-surface px-3 py-1 text-xs font-semibold text-slate-ink">
              {badge}
            </Text>
          ) : null}
          {onPress ? <Text className="text-xs font-semibold text-slate-muted">Details ›</Text> : null}
        </View>
      </View>
      {children ? <View className="mt-3">{children}</View> : null}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
        {CardContent}
      </TouchableOpacity>
    );
  }

  return CardContent;
}

export default TimelineCard;



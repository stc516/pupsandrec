import { ReactNode } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  trailing?: ReactNode;
};

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  trailing,
}: SectionHeaderProps) {
  return (
    <View className="mb-3 flex-row items-end justify-between">
      <View className="flex-1">
        {subtitle ? (
          <Text className="text-xs uppercase tracking-[0.2em] text-slate-muted">
            {subtitle}
          </Text>
        ) : null}
        <Text className="text-xl font-semibold text-slate-ink">{title}</Text>
      </View>
      {trailing ?? null}
      {actionLabel ? (
        <TouchableOpacity onPress={onActionPress} activeOpacity={0.8}>
          <Text className="text-sm font-semibold text-sky-brand">{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export default SectionHeader;



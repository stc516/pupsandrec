import type { ReactNode } from 'react';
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
    <View className="mt-1 mb-3 flex-row items-end justify-between gap-3">
      <View className="min-w-0 flex-1 pr-3">
        {subtitle ? (
          <Text className="mb-1 font-nunito text-xs uppercase tracking-wider text-duo-muted-light">
            {subtitle}
          </Text>
        ) : null}
        <Text className="font-fredoka text-lg text-slate-ink">{title}</Text>
      </View>
      {trailing ?? null}
      {actionLabel ? (
        <TouchableOpacity onPress={onActionPress} activeOpacity={0.8}>
          <Text className="font-nunito-heavy text-xs text-duo-link">{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export default SectionHeader;

import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { cardElevated, nestedCardStyle, softCardStyle } from '@/theme/duolingoStyle';

export type CardVariant = 'elevated' | 'soft' | 'nested';

type CardProps = {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  /** elevated: default white panel; soft: dashed empty states; nested: inset fill inside another surface */
  variant?: CardVariant;
};

const BASE: Record<CardVariant, string> = {
  elevated: 'mb-3 overflow-hidden rounded-[20px] p-4',
  soft: 'mb-3 overflow-hidden rounded-[20px] p-4',
  nested: 'mb-0 overflow-hidden rounded-2xl p-3',
};

export function Card({
  children,
  className = '',
  style,
  variant = 'elevated',
}: CardProps) {
  const surface =
    variant === 'elevated' ? cardElevated : variant === 'soft' ? softCardStyle : nestedCardStyle;
  return (
    <View className={`${BASE[variant]} ${className}`.trim()} style={[surface, style]}>
      {children}
    </View>
  );
}

export default Card;

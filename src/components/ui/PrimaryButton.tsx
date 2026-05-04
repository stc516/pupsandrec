import type { ReactNode } from 'react';
import React from 'react';
import { Platform, Pressable, Text, View, type ViewStyle } from 'react-native';
import { DUO } from '@/theme/duolingoStyle';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  className?: string;
  textClassName?: string;
  disabled?: boolean;
  icon?: ReactNode;
};

const faceStyle = (pressed: boolean, disabled: boolean): ViewStyle => ({
  backgroundColor: DUO.primary,
  borderRadius: DUO.radiusLg,
  paddingVertical: 14,
  paddingHorizontal: 20,
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 52,
  opacity: disabled ? 0.5 : 1,
  borderBottomWidth: pressed || disabled ? 0 : DUO.edgeWidth,
  borderBottomColor: DUO.primaryEdge,
  transform: [{ translateY: pressed && !disabled ? DUO.pressTranslateY : 0 }],
  ...Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: pressed ? 0 : 1 },
      shadowOpacity: pressed ? 0 : 0.12,
      shadowRadius: pressed ? 0 : 2,
    },
    android: {
      elevation: pressed ? 2 : 5,
    },
    default: {},
  }),
});

export function PrimaryButton({
  label,
  onPress,
  className = '',
  textClassName = '',
  disabled = false,
  icon,
}: PrimaryButtonProps) {
  const flexOne = className.includes('flex-1');

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className={className}
      style={flexOne ? { flex: 1 } : undefined}
    >
      {({ pressed }) => (
        <View
          style={[
            faceStyle(pressed, disabled),
            flexOne ? { flex: 1, alignSelf: 'stretch' } : null,
          ]}
        >
          <View className="flex-row items-center justify-center gap-2">
            {icon}
            <Text
              className={`font-fredoka text-base text-center text-white ${textClassName}`.trim()}
            >
              {label}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

export default PrimaryButton;

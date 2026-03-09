import type { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  className?: string;
  textClassName?: string;
  disabled?: boolean;
  icon?: ReactNode;
};

export function PrimaryButton({
  label,
  onPress,
  className = '',
  textClassName = '',
  disabled = false,
  icon,
}: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled ? styles.buttonDisabled : null]}
      className={className}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={disabled}
    >
      <View style={styles.content}>
        {icon}
        <Text style={styles.label} className={textClassName}>
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default PrimaryButton;

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    textAlign: 'center',
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});

import { Text, TouchableOpacity, View, Switch } from 'react-native';

type SettingRowProps = {
  label: string;
  description?: string;
  value?: boolean;
  onValueChange?: (next: boolean) => void;
  trailingText?: string;
  onPress?: () => void;
};

export function SettingRow({
  label,
  description,
  value,
  onValueChange,
  trailingText,
  onPress,
}: SettingRowProps) {
  const Container = onPress ? TouchableOpacity : View;
  return (
    <Container
      className="flex-row items-center justify-between rounded-2xl border-2 border-duo-border bg-white px-4 py-3"
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View className="flex-1 pr-4">
        <Text className="text-base font-semibold text-slate-ink">{label}</Text>
        {description ? (
          <Text className="mt-1 text-sm leading-5 text-slate-muted">{description}</Text>
        ) : null}
      </View>
      {typeof value === 'boolean' && onValueChange ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ true: '#FF6B3D', false: '#FFF8F3' }}
          thumbColor="#ffffff"
        />
      ) : trailingText ? (
        <View className="flex-row items-center gap-2">
          <Text className="text-sm text-slate-muted">{trailingText}</Text>
          {onPress ? <Text className="text-base text-slate-muted">›</Text> : null}
        </View>
      ) : onPress ? (
        <Text className="text-base text-slate-muted">›</Text>
      ) : null}
    </Container>
  );
}

export default SettingRow;



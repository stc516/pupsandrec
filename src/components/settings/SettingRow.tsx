import { Text, View, Switch } from 'react-native';

type SettingRowProps = {
  label: string;
  description?: string;
  value?: boolean;
  onValueChange?: (next: boolean) => void;
  trailingText?: string;
};

export function SettingRow({
  label,
  description,
  value,
  onValueChange,
  trailingText,
}: SettingRowProps) {
  return (
    <View className="flex-row items-center justify-between rounded-2xl border border-slate-border px-4 py-3">
      <View className="flex-1 pr-4">
        <Text className="text-base font-semibold text-slate-ink">{label}</Text>
        {description ? (
          <Text className="text-sm text-slate-muted">{description}</Text>
        ) : null}
      </View>
      {typeof value === 'boolean' && onValueChange ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ true: '#4ea8ff', false: '#cbd5f5' }}
          thumbColor="#ffffff"
        />
      ) : trailingText ? (
        <Text className="text-sm text-slate-muted">{trailingText}</Text>
      ) : null}
    </View>
  );
}

export default SettingRow;



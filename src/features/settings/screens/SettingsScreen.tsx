import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import SettingRow from '@/components/settings/SettingRow';
import { useAppStore } from '@/state/appStore';

const themeOptions: Array<{ label: string; value: 'light' | 'dark' | 'system' }> = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'System', value: 'system' },
];

export function SettingsScreen() {
  const { theme, setTheme } = useAppStore((state) => ({
    theme: state.theme,
    setTheme: state.setTheme,
  }));
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);

  return (
    <ScreenContainer scrollable>
      <SectionHeader title="Settings" subtitle="Control your Pups & Rec experience" />

      <SectionHeader title="Account" />
      <View className="gap-3">
        <SettingRow
          label="Profile"
          description="Manage name, handle, avatar"
          trailingText="Stephen & Crew"
        />
        <SettingRow
          label="Push notifications"
          description="Walks, badges, reminders"
          value={pushEnabled}
          onValueChange={setPushEnabled}
        />
        <SettingRow
          label="Email summaries"
          description="Weekly adventure recap"
          value={emailEnabled}
          onValueChange={setEmailEnabled}
        />
      </View>

      <SectionHeader title="Theme" subtitle="Match the Figma palette" />
      <View className="flex-row gap-3">
        {themeOptions.map((option) => {
          const isActive = theme === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              className={`flex-1 rounded-2xl border px-3 py-3 ${
                isActive ? 'border-sky-brand bg-sky-brand/10' : 'border-slate-border'
              }`}
              onPress={() => setTheme(option.value)}
            >
              <Text className="text-base font-semibold text-slate-ink">{option.label}</Text>
              {isActive ? (
                <Text className="text-xs uppercase text-sky-brand">Active</Text>
              ) : (
                <Text className="text-xs text-slate-muted">Tap to use</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <SectionHeader title="Pets" />
      <View className="gap-3">
        <SettingRow label="Manage profiles" description="Edit Bailey & Meiomi" />
        <SettingRow label="Health records" description="Share with your vet" />
        <SettingRow label="Reminders" description="Sync with calendars" />
      </View>

      <SectionHeader title="About" />
      <View className="gap-3">
        <SettingRow label="Community guidelines" />
        <SettingRow label="Support" trailingText="help@pupsandrec.app" />
        <TouchableOpacity className="rounded-2xl border border-rose-200 px-4 py-3">
          <Text className="text-center text-base font-semibold text-rose-500">Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

export default SettingsScreen;



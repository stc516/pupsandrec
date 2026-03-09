import { useState } from 'react';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { Text, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import SettingRow from '@/components/settings/SettingRow';
import { signOut } from '@/services/auth';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/state/appStore';

const themeOptions: Array<{ label: string; value: 'light' | 'dark' | 'system' }> = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'System', value: 'system' },
];

export function SettingsScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);

  return (
    <ScreenContainer scrollable>
      <AppHeader title="Settings" subtitle="Control your Pups & Rec experience" />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Preferences</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">Personalize notifications, theme, and account</Text>
      </Card>

      <SectionHeader title="Account" />
      <Card className="border-0">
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
      </Card>

      <SectionHeader title="Theme" subtitle="Match the Figma palette" />
      <Card className="border-0">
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
      </Card>

      <SectionHeader title="Pets" />
      <Card className="border-0">
      <View className="gap-3">
        <SettingRow label="Manage profiles" description="Edit pet profiles" />
        <SettingRow label="Health records" description="Share with your vet" />
        <SettingRow
          label="Reminders"
          description="Sync with calendars"
          onPress={() => navigation.navigate('Reminders')}
        />
      </View>
      </Card>

      <SectionHeader title="About" />
      <Card className="border-0">
      <View className="gap-3">
        <SettingRow label="Community guidelines" />
        <SettingRow label="Support" trailingText="help@pupsandrec.app" />
        <PrimaryButton
          label="Sign Out"
          className="bg-rose-500"
          onPress={() => {
            void signOut();
          }}
        />
      </View>
      </Card>
    </ScreenContainer>
  );
}

export default SettingsScreen;



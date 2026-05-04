import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore } from '@/state/appStore';
import type { JournalStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalEntry'>;

export function JournalEntryScreen({ route, navigation }: Props) {
  const { entryId } = route.params;
  const entry = useAppStore((state) => state.journalEntries.find((item) => item.id === entryId));

  const pets = useAppStore((state) => state.pets);
  const petsById = useMemo(
    () =>
      pets.reduce<Record<string, string>>((acc, pet) => {
        acc[pet.id] = pet.name;
        return acc;
      }, {}),
    [pets],
  );

  if (!entry) {
    return (
      <ScreenContainer>
        <SectionHeader title="Entry not found" actionLabel="Close" onActionPress={() => navigation.goBack()} />
        <View className="rounded-duo-lg bg-white p-4 shadow-sm">
          <Text className="text-sm text-slate-muted">This journal entry no longer exists.</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SectionHeader
        title={entry.title}
        subtitle={`${entry.timestamp} · ${petsById[entry.petId] ?? 'Explorer Pup'}`}
        actionLabel="Close"
        onActionPress={() => navigation.goBack()}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="rounded-duo-lg bg-white p-4 shadow-sm">
          <Text className="text-sm uppercase text-slate-muted">Mood</Text>
          <Text className="text-lg font-semibold text-slate-ink">{entry.mood}</Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
            {entry.tags.map((tag) => (
              <Text
                key={tag}
                className="rounded-pill bg-duo-card px-3 py-1 text-xs font-semibold text-slate-muted"
              >
                #{tag}
              </Text>
            ))}
          </View>
        </View>
        <View className="mt-4 rounded-duo-lg bg-white p-4 shadow-sm">
          <Text className="text-base text-slate-ink">{entry.body}</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

export default JournalEntryScreen;



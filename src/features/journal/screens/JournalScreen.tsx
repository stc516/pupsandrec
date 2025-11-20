import { Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import TimelineCard from '@/components/cards/TimelineCard';
import { useAppStore } from '@/state/appStore';
import type { JournalStackParamList } from '@/navigation/types';
import { sampleJournalEntries } from '../data/sampleEntries';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalList'>;

export function JournalScreen({ navigation }: Props) {
  const petsById = useAppStore((state) =>
    state.pets.reduce<Record<string, string>>((acc, pet) => {
      acc[pet.id] = pet.name;
      return acc;
    }, {}),
  );

  return (
    <ScreenContainer scrollable>
      <SectionHeader
        title="Private Journal"
        subtitle="Memories that fuel the streak"
        actionLabel="New Entry"
        onActionPress={() => {}}
      />
      <View className="gap-3">
        {sampleJournalEntries.map((entry) => (
          <TimelineCard
            key={entry.id}
            icon="📝"
            title={entry.title}
            subtitle={`${entry.timestamp} · ${petsById[entry.petId] ?? 'Explorer Pup'}`}
            meta={entry.excerpt}
            badge={entry.shared ? 'Shared' : 'Private'}
            onPress={() => navigation.navigate('JournalEntry', { entryId: entry.id })}
          >
            <View className="flex-row flex-wrap gap-2">
              {entry.tags.map((tag) => (
                <Text
                  key={tag}
                  className="rounded-pill bg-slate-surface px-3 py-1 text-xs font-semibold text-slate-muted"
                >
                  #{tag}
                </Text>
              ))}
              <Text className="rounded-pill bg-sky-brand/10 px-3 py-1 text-xs font-semibold text-sky-brand">
                Mood: {entry.mood}
              </Text>
            </View>
          </TimelineCard>
        ))}
      </View>
    </ScreenContainer>
  );
}

export default JournalScreen;



import { FlatList, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import TimelineCard from '@/components/cards/TimelineCard';
import SectionHeader from '@/components/sections/SectionHeader';
import type { ActivityStackParamList } from '@/navigation/types';

const historyItems = [
  {
    id: 'hist-001',
    petName: 'Bailey',
    route: 'Forest Park Loop',
    distance: '3.2 mi',
    duration: '48 min',
    mood: 'Adventurous',
    date: 'Nov 16, 2025',
  },
  {
    id: 'hist-002',
    petName: 'Meiomi',
    route: 'Magnuson Beach',
    distance: '2.1 mi',
    duration: '36 min',
    mood: 'Playful',
    date: 'Nov 15, 2025',
  },
  {
    id: 'hist-003',
    petName: 'Bailey',
    route: 'Mt. Tabor Summit',
    distance: '4.0 mi',
    duration: '59 min',
    mood: 'Focused',
    date: 'Nov 13, 2025',
  },
];

type Props = NativeStackScreenProps<ActivityStackParamList, 'ActivityHistory'>;

export function ActivityHistoryScreen({ navigation }: Props) {
  return (
    <ScreenContainer>
      <SectionHeader
        title="Activity History"
        subtitle="Auto-syncs to diaries"
        actionLabel="Close"
        onActionPress={() => navigation.goBack()}
      />
      <FlatList
        data={historyItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TimelineCard
            icon="🧭"
            title={`${item.petName} — ${item.route}`}
            subtitle={item.date}
            meta={`${item.distance} · ${item.duration} · Mood: ${item.mood}`}
          />
        )}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View className="h-3" />}
      />
      <View className="mt-4">
        <TimelineCard
          icon="📄"
          accentColor="#fde68a"
          title="Need CSV exports?"
          subtitle="Connect to your vet or trainer with one tap (coming soon)."
        />
      </View>
      <TouchableOpacity className="mt-3" onPress={() => navigation.goBack()}>
        <TimelineCard
          icon="↩️"
          accentColor="#e2e8f0"
          title="Back to Activity Overview"
          subtitle="Return to live tracker"
        />
      </TouchableOpacity>
    </ScreenContainer>
  );
}

export default ActivityHistoryScreen;



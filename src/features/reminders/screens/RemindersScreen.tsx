import { View } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import TimelineCard from '@/components/cards/TimelineCard';
import { useAppStore } from '@/state/appStore';

const reminderItems = [
  {
    id: 'walk-am',
    petId: 'bailey',
    title: 'Morning Walk',
    subtitle: 'Forest Park loop',
    meta: '7:00 AM · Daily',
    badge: 'Walk',
    icon: '🦮',
    accentColor: '#e0f2fe',
  },
  {
    id: 'meds',
    petId: 'bailey',
    title: 'Joint supplement',
    subtitle: 'Glucosamine chew',
    meta: '8:00 PM · Daily',
    badge: 'Meds',
    icon: '💊',
    accentColor: '#fee2e2',
  },
  {
    id: 'groom',
    petId: 'meiomi',
    title: 'Grooming',
    subtitle: 'Northlake Pup Spa',
    meta: 'Sat · 2:00 PM · Monthly',
    badge: 'Groom',
    icon: '✂️',
    accentColor: '#fef3c7',
  },
];

export function RemindersScreen() {
  const { activePetId, pets } = useAppStore((state) => ({
    activePetId: state.activePetId,
    pets: state.pets,
  }));

  const petsById = pets.reduce<Record<string, string>>((acc, pet) => {
    acc[pet.id] = pet.name;
    return acc;
  }, {});

  const entries = reminderItems.filter((item) =>
    activePetId ? item.petId === activePetId : true,
  );

  return (
    <ScreenContainer scrollable>
      <SectionHeader
        title="Reminders"
        subtitle="Keep walks, meds, grooming on schedule"
        actionLabel="Add reminder"
        onActionPress={() => {}}
      />
      <SectionHeader title="Upcoming" />
      <TimelineCard
        icon="🔔"
        accentColor="#ddd6fe"
        title="Push notifications"
        subtitle="Bailey & Meiomi"
        meta="Send 15 min before each event"
        badge="Enabled"
      />
      <SectionHeader title="Per-pet" />
      <View className="gap-3">
        {entries.map((reminder) => (
          <TimelineCard
            key={reminder.id}
            icon={reminder.icon}
            accentColor={reminder.accentColor}
            title={`${reminder.title} · ${petsById[reminder.petId] ?? 'Pack'}`}
            subtitle={reminder.subtitle}
            meta={reminder.meta}
            badge={reminder.badge}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}

export default RemindersScreen;



import { View } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import TimelineCard from '@/components/cards/TimelineCard';
import { useAppStore } from '@/state/appStore';

const medicalTimeline = [
  {
    id: 'med-vax',
    petId: 'bailey',
    title: 'Vaccines',
    subtitle: 'Rabies booster scheduled',
    meta: 'Due Mar 18, 2026 · Laurelhurst Animal Clinic',
    badge: 'Up to date',
    icon: '💉',
    accentColor: '#e0f2fe',
  },
  {
    id: 'med-meds',
    petId: 'bailey',
    title: 'Meds',
    subtitle: 'Heartworm preventive',
    meta: 'Next dose Friday · Reminder at 8:00 PM',
    badge: 'Due soon',
    icon: '💊',
    accentColor: '#fee2e2',
  },
  {
    id: 'med-vet',
    petId: 'meiomi',
    title: 'Vet visit',
    subtitle: 'Annual wellness exam',
    meta: 'Dec 12 · Northlake Vet · Bring vaccine card',
    badge: 'Confirmed',
    icon: '🩺',
    accentColor: '#fef3c7',
  },
];

export function MedicalScreen() {
  const { pets, activePetId } = useAppStore((state) => ({
    pets: state.pets,
    activePetId: state.activePetId,
  }));

  const petsById = pets.reduce<Record<string, string>>((acc, pet) => {
    acc[pet.id] = pet.name;
    return acc;
  }, {});

  const entries = medicalTimeline.filter((item) =>
    activePetId ? item.petId === activePetId : true,
  );

  return (
    <ScreenContainer scrollable>
      <SectionHeader
        title="Health Hub"
        subtitle="Track meds, vaccines, vet visits"
        actionLabel="Add record"
        onActionPress={() => {}}
      />
      <View className="gap-3">
        {entries.map((item) => (
          <TimelineCard
            key={item.id}
            icon={item.icon}
            accentColor={item.accentColor}
            title={`${item.title} · ${petsById[item.petId] ?? 'Pack'}`}
            subtitle={item.subtitle}
            meta={item.meta}
            badge={item.badge}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}

export default MedicalScreen;



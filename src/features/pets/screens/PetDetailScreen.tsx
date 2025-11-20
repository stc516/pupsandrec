import { Image, ScrollView, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { useAppStore } from '@/state/appStore';
import type { PetProfile } from '@/types/pet';
import type { PetsStackParamList } from '@/navigation/types';
import SectionHeader from '@/components/sections/SectionHeader';
import TimelineCard from '@/components/cards/TimelineCard';

type Props = NativeStackScreenProps<PetsStackParamList, 'PetDetail'>;

const detailSections: Array<{
  title: string;
  fields: (pet: PetProfile) => Array<{ label: string; value: string }>;
}> = [
  {
    title: 'Vitals',
    fields: (pet: PetProfile) => [
      { label: 'Breed', value: pet.breed },
      { label: 'Color', value: pet.color },
      { label: 'Weight', value: `${pet.weightLbs} lbs` },
    ],
  },
  {
    title: 'Favorite Parks',
    fields: (pet: PetProfile) =>
      pet.favoriteParks.map((park) => ({ label: 'Park', value: park })),
  },
];

const healthSnapshots = [
  {
    id: 'meds',
    title: 'Meds',
    subtitle: 'Joint supplement',
    meta: 'Next dose Friday · Auto reminder set',
    icon: '💊',
    accentColor: '#fee2e2',
  },
  {
    id: 'vet',
    title: 'Vet Visit',
    subtitle: 'Annual exam',
    meta: 'Scheduled Dec 12 · Laurelhurst Animal Clinic',
    icon: '🩺',
    accentColor: '#e0f2fe',
  },
];

const calcAge = (birthday: string) => {
  const diff = Date.now() - new Date(birthday).getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

export function PetDetailScreen({ route }: Props) {
  const { petId } = route.params;
  const pet = useAppStore((state) => state.pets.find((p) => p.id === petId));

  if (!pet) {
    return (
      <ScreenContainer>
        <Text className="text-lg font-semibold text-slate-ink">Pet not found.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <SectionHeader
        title="Pet Profile"
        subtitle="Memory engine"
        actionLabel="Edit"
        onActionPress={() => {}}
      />
      <View className="items-center">
        <Image source={{ uri: pet.avatar }} className="h-40 w-40 rounded-3xl" />
        <Text className="mt-4 text-3xl font-semibold text-slate-ink">{pet.name}</Text>
        <Text className="text-slate-muted">
          {pet.breed} · {calcAge(pet.birthday)} yrs · {pet.sex}
        </Text>
        <View className="mt-3 flex-row gap-3">
          <Text className="rounded-pill bg-slate-surface px-4 py-1 text-sm text-slate-ink">
            {pet.title}
          </Text>
          <Text className="rounded-pill bg-sky-brand/10 px-4 py-1 text-sm text-sky-brand">
            {pet.points} pts
          </Text>
        </View>
      </View>

      <SectionHeader title="Highlights" subtitle="Badges & milestones" />
      <View className="rounded-card bg-white p-4 shadow-sm">
        {pet.achievements.length === 0 ? (
          <Text className="text-sm text-slate-muted">No badges yet — go explore!</Text>
        ) : (
          pet.achievements.map((item) => (
            <TimelineCard
              key={item.id}
              icon="🏅"
              title={item.name}
              subtitle={item.earnedAt}
              meta={item.description}
            />
          ))
        )}
      </View>

      <SectionHeader title="Gallery" subtitle="Favorite snaps" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        <View className="flex-row gap-3">
          {pet.gallery.map((photo, index) => (
            <Image
              key={`${photo}-${index}`}
              source={{ uri: photo }}
              className="h-40 w-32 rounded-2xl"
            />
          ))}
        </View>
      </ScrollView>

      <SectionHeader title="Health Snapshot" subtitle="Auto-synced" />
      <View className="gap-3">
        {healthSnapshots.map((card) => (
          <TimelineCard
            key={card.id}
            icon={card.icon}
            accentColor={card.accentColor}
            title={card.title}
            subtitle={card.subtitle}
            meta={card.meta}
          />
        ))}
      </View>

      {detailSections.map((section) => (
        <View key={section.title} className="rounded-card bg-white p-4 shadow-sm">
          <SectionHeader title={section.title} />
          <View className="mt-3 gap-2">
            {section.fields(pet).map((field, index) => (
              <View
                key={`${field.label}-${index}`}
                className="flex-row justify-between rounded-2xl border border-slate-border px-3 py-2"
              >
                <Text className="text-sm text-slate-muted">{field.label}</Text>
                <Text className="text-base font-semibold text-slate-ink">
                  {field.value}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScreenContainer>
  );
}

export default PetDetailScreen;



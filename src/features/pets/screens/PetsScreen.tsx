import { FlatList, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import PetProfileCard from '@/components/cards/PetProfileCard';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore } from '@/state/appStore';
import type { PetsStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<PetsStackParamList, 'PetsList'>;

const medsStatuses = {
  bailey: 'Meds due Friday',
  meiomi: 'All set this week',
} as Record<string, string>;

export function PetsScreen({ navigation }: Props) {
  const pets = useAppStore((state) => state.pets);

  return (
    <ScreenContainer>
      <SectionHeader
        title="Your Crew"
        subtitle="Bailey & Meiomi"
        actionLabel="Add Pet"
        onActionPress={() => {}}
      />
      <FlatList
        data={pets}
        keyExtractor={(pet) => pet.id}
        renderItem={({ item }) => (
          <PetProfileCard
            pet={item}
            medsStatus={medsStatuses[item.id] ?? 'All meds up to date'}
            onPress={() => navigation.navigate('PetDetail', { petId: item.id })}
          />
        )}
        ListFooterComponent={
          <View className="rounded-card border border-dashed border-slate-border p-4">
            <Text className="text-base font-semibold text-slate-ink">
              Add another pet
            </Text>
            <Text className="text-slate-muted">
              Bring the whole pack into the adventure log.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

export default PetsScreen;



import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore } from '@/state/appStore';
import type { ActivityStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<ActivityStackParamList, 'StartWalk'>;

export function StartWalkScreen({ navigation }: Props) {
  const { pets, activePetId, setActivePet } = useAppStore();
  const [selectedPetId, setSelectedPetId] = useState(activePetId ?? pets[0]?.id);

  const handleSelectPet = (petId: string) => {
    setSelectedPetId(petId);
    setActivePet(petId);
  };

  const selectedPet = pets.find((pet) => pet.id === selectedPetId) ?? pets[0];

  return (
    <ScreenContainer>
      <SectionHeader
        title="Start Walk"
        subtitle="Pick a companion & hit go"
        actionLabel="Close"
        onActionPress={() => navigation.goBack()}
      />

      <SectionHeader title="Select Companion" />
      <View className="mb-4 flex-row gap-3">
        {pets.map((pet) => {
          const isSelected = pet.id === selectedPetId;
          return (
            <TouchableOpacity
              key={pet.id}
              className={`flex-1 rounded-2xl border px-3 py-4 ${
                isSelected ? 'border-sky-brand bg-sky-brand/10' : 'border-slate-border'
              }`}
              onPress={() => handleSelectPet(pet.id)}
            >
              <Text className="text-sm uppercase text-slate-muted">{pet.breed}</Text>
              <Text className="text-lg font-semibold text-slate-ink">{pet.name}</Text>
              <Text className="text-xs text-slate-muted">{pet.title}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View className="rounded-card bg-white p-4 shadow-sm">
        <View className="flex-row justify-between">
          <View>
            <Text className="text-xs uppercase text-slate-muted">Timer</Text>
            <Text className="text-3xl font-bold text-slate-ink">00:00:00</Text>
          </View>
          <View>
            <Text className="text-xs uppercase text-slate-muted">Distance</Text>
            <Text className="text-3xl font-bold text-slate-ink">0.00 mi</Text>
          </View>
          <View>
            <Text className="text-xs uppercase text-slate-muted">Pace</Text>
            <Text className="text-3xl font-bold text-slate-ink">--</Text>
          </View>
        </View>
        <Text className="mt-2 text-sm text-slate-muted">
          GPS lock ready · photos auto-save to {selectedPet?.name}'s diary
        </Text>
      </View>

      <SectionHeader title="Route Preview" />
      <View className="rounded-card border border-dashed border-sky-brand/50 bg-sky-brand/10 p-4">
        <Text className="text-base font-semibold text-slate-ink">
          Forest Park Out-and-Back
        </Text>
        <Text className="text-sm text-slate-muted">Est. 3.0 mi · 45 min</Text>
        <View className="mt-3 h-32 rounded-2xl border border-slate-border bg-white/60" />
      </View>

      <SectionHeader title="Session Controls" />
      <View className="flex-row gap-3">
        <TouchableOpacity className="flex-1 rounded-card bg-slate-ink/90 py-4">
          <Text className="text-center text-base font-semibold text-white">Start Session</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 rounded-card border border-slate-border py-4">
          <Text className="text-center text-base font-semibold text-slate-ink">
            Add Photos
          </Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        className="mt-3 rounded-card border border-slate-border py-4"
        onPress={() => navigation.goBack()}
      >
        <Text className="text-center text-base font-semibold text-slate-ink">
          Back to Activity
        </Text>
      </TouchableOpacity>
    </ScreenContainer>
  );
}

export default StartWalkScreen;



import { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import { createActivity as createActivityRemote } from '@/services/activity';
import { useAppStore } from '@/state/appStore';
import type { ActivityStackParamList } from '@/navigation/types';
import type { ActivityType } from '@/state/appStore';

type Props = NativeStackScreenProps<ActivityStackParamList, 'StartWalk'>;

export function StartWalkScreen({ navigation }: Props) {
  const authUser = useAppStore((state) => state.authUser);
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const setActivePet = useAppStore((state) => state.setActivePet);
  const addActivity = useAppStore((state) => state.addActivity);
  const upsertActivity = useAppStore((state) => state.upsertActivity);
  const [selectedPetId, setSelectedPetId] = useState(activePetId ?? pets[0]?.id);
  const [activityType, setActivityType] = useState<ActivityType>('walk');
  const [duration, setDuration] = useState('45');
  const [distance, setDistance] = useState('3.0');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSelectPet = (petId: string) => {
    setSelectedPetId(petId);
    setActivePet(petId);
  };

  const selectedPet = pets.find((pet) => pet.id === selectedPetId) ?? pets[0];

  const handleSaveWalk = async () => {
    if (!selectedPetId) {
      setError('Choose a pet first.');
      return;
    }
    const durationValue = Number(duration);
    const distanceValue = Number(distance);
    if (Number.isNaN(durationValue) || durationValue <= 0) {
      setError('Duration must be greater than zero.');
      return;
    }
    if (Number.isNaN(distanceValue) || distanceValue < 0) {
      setError('Distance must be zero or more.');
      return;
    }
    const payload = {
      petId: selectedPetId,
      type: activityType,
      dateISO: new Date().toISOString(),
      durationMinutes: durationValue,
      distanceMi: distanceValue,
      notes: notes.trim(),
    };
    if (authUser?.id) {
      try {
        const created = await createActivityRemote(authUser.id, payload);
        upsertActivity(created);
      } catch {
        setError('Unable to save activity to Supabase.');
        return;
      }
    } else {
      addActivity(payload);
    }
    setError(null);
    navigation.navigate('ActivityHistory');
  };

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

      <SectionHeader title="Session Details" />
      <View className="rounded-card border border-slate-border bg-white p-4 shadow-sm">
        <View className="mb-2 flex-row flex-wrap gap-2">
          {(['walk', 'park', 'training', 'play', 'other'] as ActivityType[]).map((type) => (
            <TouchableOpacity
              key={type}
              className={`rounded-pill px-3 py-1 ${
                activityType === type ? 'bg-sky-brand/15' : 'border border-slate-border'
              }`}
              onPress={() => setActivityType(type)}
            >
              <Text className="text-xs font-semibold capitalize text-slate-ink">{type}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          value={duration}
          onChangeText={setDuration}
          keyboardType="numeric"
          placeholder="Duration (min)"
          className="rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
        />
        <TextInput
          value={distance}
          onChangeText={setDistance}
          keyboardType="decimal-pad"
          placeholder="Distance (mi)"
          className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
        />
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes (optional)"
          className="mt-2 rounded-2xl border border-slate-border px-3 py-2 text-slate-ink"
        />
        {error ? <Text className="mt-2 text-xs text-rose-500">{error}</Text> : null}
      </View>

      <SectionHeader title="Session Controls" />
      <View className="flex-row gap-3">
        <TouchableOpacity
          className="flex-1 rounded-card bg-slate-ink/90 py-4"
          onPress={() => {
            void handleSaveWalk();
          }}
        >
          <Text className="text-center text-base font-semibold text-white">Save Walk</Text>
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



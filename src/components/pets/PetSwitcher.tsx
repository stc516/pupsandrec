import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useAppStore } from '@/state/appStore';

export function PetSwitcher() {
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const petContextMode = useAppStore((state) => state.petContextMode);
  const setActivePet = useAppStore((state) => state.setActivePet);
  const setAllPetsMode = useAppStore((state) => state.setAllPetsMode);

  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-xs font-semibold uppercase tracking-wide text-slate-muted">Pet Context</Text>
        <Text className="text-xs text-slate-muted">
          {petContextMode === 'all' ? 'All Pets' : pets.find((pet) => pet.id === activePetId)?.name ?? 'Selected'}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
      <TouchableOpacity
        className={`w-[170px] flex-row items-center rounded-2xl border px-3 py-3 ${
          petContextMode === 'all' ? 'border-sky-brand bg-sky-brand/10' : 'border-slate-border'
        }`}
        onPress={setAllPetsMode}
        activeOpacity={0.85}
      >
        <View className="mr-2 h-10 w-10 items-center justify-center rounded-2xl bg-slate-surface">
          <Text className="text-lg">🐾</Text>
        </View>
        <View className="flex-1">
          <Text
            className={`text-base font-semibold ${
              petContextMode === 'all' ? 'text-slate-ink' : 'text-slate-muted'
            }`}
          >
            All Pets
          </Text>
          <Text className="text-xs text-slate-muted">Combined view</Text>
        </View>
        {petContextMode === 'all' ? <Text className="text-2xl">⭐️</Text> : null}
      </TouchableOpacity>
      {pets.map((pet) => {
        const isActive = petContextMode === 'single' && pet.id === activePetId;
        return (
          <TouchableOpacity
            key={pet.id}
            className={`w-[190px] flex-row items-center rounded-2xl border px-3 py-3 ${
              isActive ? 'border-sky-brand bg-sky-brand/10' : 'border-slate-border'
            }`}
            onPress={() => setActivePet(pet.id)}
            activeOpacity={0.85}
          >
            <Image source={{ uri: pet.avatar }} className="mr-2 h-10 w-10 rounded-2xl" />
            <View className="flex-1">
              <Text
                className={`text-base font-semibold ${
                  isActive ? 'text-slate-ink' : 'text-slate-muted'
                }`}
              >
                {pet.name}
              </Text>
              <Text className="text-xs text-slate-muted">{pet.breed}</Text>
            </View>
            {isActive && <Text className="text-2xl">⭐️</Text>}
          </TouchableOpacity>
        );
      })}
      </ScrollView>
    </View>
  );
}

export default PetSwitcher;



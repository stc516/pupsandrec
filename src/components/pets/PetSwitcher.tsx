import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useAppStore } from '@/state/appStore';

export function PetSwitcher() {
  const { pets, activePetId, setActivePet } = useAppStore();

  return (
    <View className="mb-4 flex-row gap-3">
      {pets.map((pet) => {
        const isActive = pet.id === activePetId;
        return (
          <TouchableOpacity
            key={pet.id}
            className={`flex-1 flex-row items-center rounded-2xl border px-3 py-2 ${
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
    </View>
  );
}

export default PetSwitcher;



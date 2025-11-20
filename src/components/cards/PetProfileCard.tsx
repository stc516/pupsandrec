import { Image, Text, TouchableOpacity, View } from 'react-native';
import type { PetProfile } from '@/types/pet';

type PetProfileCardProps = {
  pet: PetProfile;
  medsStatus: string;
  onPress?: () => void;
};

export function PetProfileCard({ pet, medsStatus, onPress }: PetProfileCardProps) {
  return (
    <TouchableOpacity
      className="mb-4 flex-row items-center gap-4 rounded-card bg-white p-4 shadow-sm"
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Image source={{ uri: pet.avatar }} className="h-20 w-20 rounded-3xl" />
      <View className="flex-1">
        <Text className="text-lg font-semibold text-slate-ink">{pet.name}</Text>
        <Text className="text-slate-muted">
          {pet.breed} · {pet.title}
        </Text>
        <Text className="text-sm text-sky-brand">{medsStatus}</Text>
      </View>
      <View className="items-end">
        <Text className="rounded-pill bg-slate-surface px-3 py-1 text-xs font-semibold text-slate-ink">
          Lv. {pet.level}
        </Text>
        <Text className="mt-2 text-xs uppercase text-slate-muted">
          {pet.points} pts
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default PetProfileCard;



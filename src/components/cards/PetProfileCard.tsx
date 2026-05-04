import { Text, TouchableOpacity, View } from 'react-native';
import type { PetProfile } from '@/types/pet';
import { PetAvatar } from '@/components/pets/PetAvatar';

type PetProfileCardProps = {
  pet: PetProfile;
  medsStatus: string;
  onPress?: () => void;
};

export function PetProfileCard({ pet, medsStatus, onPress }: PetProfileCardProps) {
  return (
    <TouchableOpacity
      className="mb-4 rounded-duo-lg border-2 border-duo-border bg-white p-4 shadow-sm"
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View className="flex-row items-center gap-4">
        <PetAvatar pet={pet} size={80} borderRadius={22} />
        <View className="flex-1">
          <Text className="text-lg font-semibold text-slate-ink">{pet.name}</Text>
          <Text className="text-slate-muted">
            {pet.breed} · {pet.title}
          </Text>
          <View className="mt-2 self-start rounded-pill bg-sky-brand/10 px-3 py-1">
            <Text className="text-xs font-semibold text-sky-brand">{medsStatus}</Text>
          </View>
        </View>
        <View className="items-end">
          <Text className="rounded-pill bg-duo-card px-3 py-1 text-xs font-semibold text-slate-ink">
            Lv. {pet.level}
          </Text>
          <Text className="mt-2 text-xs uppercase tracking-wide text-slate-muted">
            {pet.points} pts
          </Text>
          <Text className="mt-2 text-lg text-slate-muted">›</Text>
        </View>
      </View>
      <View className="mt-3 flex-row gap-2">
        <View className="rounded-2xl bg-duo-card px-3 py-2">
          <Text className="text-xs uppercase text-slate-muted">Weight</Text>
          <Text className="text-sm font-semibold text-slate-ink">{pet.weightLbs} lbs</Text>
        </View>
        <View className="rounded-2xl bg-duo-card px-3 py-2">
          <Text className="text-xs uppercase text-slate-muted">Home</Text>
          <Text className="text-sm font-semibold text-slate-ink">{pet.hometown || 'Unknown'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default PetProfileCard;



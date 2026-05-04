import { Text, TouchableOpacity } from 'react-native';
import type { PetProfile } from '@/types/pet';
import { PetAvatar } from '@/components/pets/PetAvatar';
import { DUO } from '@/theme/duolingoStyle';
import { shadowLift, shadowPackActive } from '@/theme/shadows';

type PackPetTileProps = {
  pet: Pick<PetProfile, 'breed' | 'avatar'>;
  label: string;
  isActive: boolean;
  showRoutine?: boolean;
  routineDays?: number;
  onPress: () => void;
  /** Tapping the avatar opens the photo picker for this pet. */
  onAvatarPress?: () => void;
  /** Shows a spinner over the avatar while upload is in progress. */
  uploadingAvatar?: boolean;
};

export function PackPetTile({
  pet,
  label,
  isActive,
  showRoutine,
  routineDays = 0,
  onPress,
  onAvatarPress,
  uploadingAvatar = false,
}: PackPetTileProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.92}
      className={`min-w-[118px] items-center rounded-[26px] px-3 py-4 ${
        isActive ? 'border-[3px]' : 'border-2'
      }`}
      style={[
        isActive ? shadowPackActive : shadowLift,
        {
          backgroundColor: isActive ? '#FFF9E6' : DUO.surface,
          borderColor: isActive ? '#FF6B35' : DUO.border,
        },
      ]}
    >
      <PetAvatar
        pet={pet}
        size={56}
        emphasis="playful"
        onPress={onAvatarPress}
        uploading={uploadingAvatar}
      />
      <Text
        className={`mt-2.5 text-center font-fredoka text-[15px] ${
          isActive ? 'text-orange-brand' : 'text-slate-400'
        }`}
        numberOfLines={1}
      >
        {label}
      </Text>
      {showRoutine && isActive ? (
        <Text className="mt-1.5 text-center font-nunito text-[10px] text-muted">
          Routine · {routineDays}d
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

export default PackPetTile;

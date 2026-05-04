import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';
import type { PetProfile } from '@/types/pet';
import { getBreedEmoji, hasRenderableAvatarUrl } from '@/utils/breedAvatar';

type PetAvatarProps = {
  pet: Pick<PetProfile, 'breed' | 'avatar'>;
  size?: number;
  /** Corner radius; defaults to ~22% of size (rounded tile). Pass size/2 for a full circle. */
  borderRadius?: number;
  /** Use on saturated / orange pill backgrounds (e.g. PetSwitcher selected). */
  variant?: 'default' | 'onAccent';
  /** Duolingo-style circular chip: warm yellow fill and white ring. */
  emphasis?: 'default' | 'playful';
  /** When provided the avatar becomes tappable and shows a camera badge. */
  onPress?: () => void;
  /** Show a spinner overlay while a photo is uploading. */
  uploading?: boolean;
};

export function PetAvatar({
  pet,
  size = 40,
  borderRadius,
  variant = 'default',
  emphasis = 'default',
  onPress,
  uploading = false,
}: PetAvatarProps) {
  const playful = emphasis === 'playful';
  const r = playful ? size / 2 : borderRadius ?? Math.round(size * 0.22);
  const uri = pet.avatar?.trim();
  const accent = variant === 'onAccent';
  const emojiSize = Math.round(size * (playful ? 0.46 : 0.42));

  const borderColor = accent ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,1)';
  const placeholderBg = playful ? '#FFE566' : accent ? 'rgba(255,255,255,0.25)' : '#E8E0D5';

  // Track image load failure so we can fall back to the placeholder.
  // Reset whenever the URI changes (e.g. after a new upload).
  const [imageError, setImageError] = useState(false);
  useEffect(() => {
    setImageError(false);
  }, [uri]);

  const showImage = hasRenderableAvatarUrl(uri) && !imageError;

  const avatarEl = showImage ? (
    <Image
      source={{ uri: uri! }}
      style={{
        width: size,
        height: size,
        borderRadius: r,
        borderWidth: playful ? 4 : 2,
        borderColor,
      }}
      resizeMode="cover"
      onError={() => setImageError(true)}
      accessibilityLabel={`${pet.breed} photo`}
    />
  ) : (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: r,
        borderWidth: playful ? 4 : 2,
        borderColor,
        backgroundColor: placeholderBg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityRole="image"
      accessibilityLabel={`${pet.breed} avatar`}
    >
      <Text allowFontScaling={false} style={{ fontSize: emojiSize, lineHeight: emojiSize + 2 }}>
        {getBreedEmoji(pet.breed)}
      </Text>
    </View>
  );

  const badgeSize = Math.max(18, Math.round(size * 0.28));

  const content = (
    <View style={{ width: size, height: size }}>
      {avatarEl}
      {uploading && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: size,
            height: size,
            borderRadius: r,
            backgroundColor: 'rgba(0,0,0,0.45)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator color="#fff" size={size > 50 ? 'large' : 'small'} />
        </View>
      )}
      {onPress && !uploading && (
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: badgeSize,
            height: badgeSize,
            borderRadius: badgeSize / 2,
            backgroundColor: '#FF6B3D',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: '#fff',
          }}
        >
          <Text
            style={{
              fontSize: Math.max(8, Math.round(size * 0.13)),
              lineHeight: Math.max(12, Math.round(size * 0.17)),
            }}
          >
            📷
          </Text>
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        // Explicit size guarantees the hit area even if children fail to lay out
        style={{ width: size, height: size }}
        accessibilityLabel="Change photo"
        accessibilityRole="button"
        disabled={uploading}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

export default PetAvatar;

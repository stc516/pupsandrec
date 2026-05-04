import { useEffect, useRef } from 'react';
import { Animated, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useAppStore } from '@/state/appStore';
import { PetAvatar } from '@/components/pets/PetAvatar';

export function PetSwitcher() {
  const pets = useAppStore((state) => state.pets);
  const activePetId = useAppStore((state) => state.activePetId);
  const petContextMode = useAppStore((state) => state.petContextMode);
  const setActivePet = useAppStore((state) => state.setActivePet);
  const setAllPetsMode = useAppStore((state) => state.setAllPetsMode);

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade + slight slide-up on tab switch.
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [activePetId, petContextMode, anim]);

  if (pets.length <= 1) {
    return null;
  }

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View className="mb-4">
      <Animated.View style={{ opacity, transform: [{ translateY }] }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingRight: 8 }}
        >
          <TouchableOpacity
            className={`flex-row items-center gap-2 rounded-[20px] px-3 py-2 ${
              petContextMode === 'all' ? 'bg-[#FF6B3D]' : 'bg-transparent'
            }`}
            onPress={setAllPetsMode}
            activeOpacity={0.85}
          >
            <PetAvatar
              pet={{ breed: 'All dogs', avatar: '' }}
              size={28}
              borderRadius={10}
              variant={petContextMode === 'all' ? 'onAccent' : 'default'}
            />
            <Text
              className={`text-base font-bold ${
                petContextMode === 'all' ? 'text-white' : 'text-[#888]'
              }`}
            >
              All Dogs
            </Text>
          </TouchableOpacity>

          {pets.map((pet) => {
            const isActive = petContextMode === 'single' && pet.id === activePetId;
            return (
              <TouchableOpacity
                key={pet.id}
                className={`flex-row items-center gap-2 rounded-[20px] px-3 py-2 ${
                  isActive ? 'bg-[#FF6B3D]' : 'bg-transparent'
                }`}
                onPress={() => setActivePet(pet.id)}
                activeOpacity={0.85}
              >
                <PetAvatar
                  pet={pet}
                  size={28}
                  borderRadius={10}
                  variant={isActive ? 'onAccent' : 'default'}
                />
                <Text
                  className={`text-base font-bold ${isActive ? 'text-white' : 'text-[#888]'}`}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                >
                  {pet.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

export default PetSwitcher;



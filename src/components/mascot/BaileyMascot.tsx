import { useEffect, useRef } from 'react';
import { Animated, Easing, Image } from 'react-native';

export type BaileyPose = 'running' | 'celebration' | 'guilt' | 'leash' | 'sad';

const POSE_IMAGES: Record<BaileyPose, ReturnType<typeof require>> = {
  running: require('@/assets/mascot/bailey-running.png'),
  celebration: require('@/assets/mascot/bailey-celebration.png'),
  guilt: require('@/assets/mascot/bailey-guilt.png'),
  leash: require('@/assets/mascot/bailey-leash.png'),
  sad: require('@/assets/mascot/bailey-sad.png'),
};

type Props = {
  pose: BaileyPose;
  size?: number;
};

export function BaileyMascot({ pose, size = 92 }: Props) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const prevPose = useRef<BaileyPose>(pose);

  // Infinite bounce: translateY 0 → -8 → 0, 400ms each leg, ease-in-out
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -8,
          duration: 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bounceAnim]);

  // 300ms fade transition when pose changes: out 150ms → image swaps → in 150ms
  useEffect(() => {
    if (prevPose.current === pose) return;
    prevPose.current = pose;
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [pose, fadeAnim]);

  return (
    <Animated.View
      style={{
        transform: [{ translateY: bounceAnim }],
        opacity: fadeAnim,
      }}
    >
      <Image
        source={POSE_IMAGES[pose]}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

export default BaileyMascot;

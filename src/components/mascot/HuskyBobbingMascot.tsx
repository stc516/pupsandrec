import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import HuskyMascot, { type HuskyExpression } from '@/components/mascot/HuskyMascot';

type HuskyBobbingMascotProps = {
  expression: HuskyExpression;
  size?: number;
  /**
   * Keep the bobbing subtle and brand-friendly.
   */
  amplitudePx?: number;
  /**
   * Loop duration in ms.
   */
  durationMs?: number;
};

export function HuskyBobbingMascot({
  expression,
  size,
  amplitudePx = 6,
  durationMs = 3000,
}: HuskyBobbingMascotProps) {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const half = Math.max(300, Math.floor(durationMs / 2));
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -amplitudePx,
          duration: half,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: half,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
    return () => translateY.stopAnimation();
  }, [amplitudePx, durationMs, translateY]);

  return (
    <Animated.View style={{ transform: [{ translateY }] }}>
      <HuskyMascot expression={expression} size={size} animate={false} />
    </Animated.View>
  );
}

export default HuskyBobbingMascot;


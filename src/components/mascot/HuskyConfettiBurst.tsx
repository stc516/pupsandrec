import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import type { HuskyExpression } from '@/components/mascot/HuskyMascot';

type ConfettiPiece = {
  id: string;
  color: string;
  x: number;
  delayMs: number;
  rotationDeg: number;
  fallPx: number;
  width: number;
  height: number;
};

type HuskyConfettiBurstProps = {
  /**
   * Trigger a one-time burst when true.
   * This is UI-only and does not change app state.
   */
  show: boolean;
  /**
   * Optional: if you want the mascot to appear centered on the burst.
   */
  mascotExpression?: HuskyExpression;
  /**
   * Mascot size.
   */
  mascotSize?: number;
};

const COLORS = {
  coral: '#FF6B3D',
  ice: '#5BC8F5',
  gold: '#FFD166',
};

export function HuskyConfettiBurst({
  show,
  mascotExpression = 'EXCITED',
  mascotSize = 84,
}: HuskyConfettiBurstProps) {
  const pieces = useMemo<ConfettiPiece[]>(
    () =>
      Array.from({ length: 18 }).map((_, i) => {
        const color = i % 3 === 0 ? COLORS.coral : i % 3 === 1 ? COLORS.ice : COLORS.gold;
        const x = -50 + i * 6 + (Math.random() - 0.5) * 10; // relative around center
        const delayMs = Math.floor(i * 20 + Math.random() * 60);
        const rotationDeg = -140 + Math.random() * 280;
        const fallPx = 64 + Math.random() * 80;
        const width = 6 + Math.random() * 6;
        const height = 10 + Math.random() * 10;
        return {
          id: `c-${i}`,
          color,
          x,
          delayMs,
          rotationDeg,
          fallPx,
          width,
          height,
        };
      }),
    [],
  );

  const { width } = Dimensions.get('window');
  // One translateY value per confetti piece.
  const yValues = useRef(pieces.map(() => new Animated.Value(0))).current;
  const opacityValues = useRef(pieces.map(() => new Animated.Value(1))).current;

  useEffect(() => {
    if (!show) return;

    yValues.forEach((val, i) => {
      val.setValue(0);
      opacityValues[i].setValue(1);
    });

    const animations = pieces.map((p, i) =>
      Animated.parallel([
        Animated.timing(yValues[i], {
          toValue: p.fallPx,
          delay: p.delayMs,
          duration: 900 + Math.floor(Math.random() * 300),
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacityValues[i], {
          toValue: 0,
          delay: p.delayMs + 200,
          duration: 700,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    // No need to keep a reference; this is a UI-only burst.
    Animated.stagger(18, animations).start();
  }, [show, opacityValues, pieces, yValues, width]);

  if (!show) return null;

  return (
    <View pointerEvents="none" style={styles.root}>
      {/* Mascot pop (small celebration) */}
      <View style={styles.mascotWrap}>
        <HuskyMascot expression={mascotExpression} size={mascotSize} />
      </View>

      {pieces.map((p, i) => {
        const translateX = p.x;
        const rotate = `${p.rotationDeg}deg`;
        return (
          <Animated.View
            key={p.id}
            style={[
              styles.piece,
              {
                backgroundColor: p.color,
                width: p.width,
                height: p.height,
                transform: [
                  { translateX },
                  { translateY: yValues[i] },
                  { rotate },
                ],
                opacity: opacityValues[i],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    height: 180,
    alignItems: 'center',
  },
  mascotWrap: {
    position: 'absolute',
    top: -6,
  },
  piece: {
    position: 'absolute',
    top: 52,
    left: '50%',
    marginLeft: -6,
    borderRadius: 4,
  },
});

export default HuskyConfettiBurst;


import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { getStreakMessage } from '@/features/gamification';

type Props = {
  streak: number;
  visible: boolean;
  onDone?: () => void;
};

export function StreakCelebration({ streak, visible, onDone }: Props) {
  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 10,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -80,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => onDone?.());
    }, 2200);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stable Animated refs; visibility drives the toast
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[styles.banner, { transform: [{ translateY }], opacity }]}
      pointerEvents="none"
    >
      <Text style={styles.fire}>🔥</Text>
      <View style={styles.bannerTextCol}>
        <Text style={styles.title}>{streak} Day Streak!</Text>
        <Text style={styles.sub}>{getStreakMessage(streak)}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 56,
    left: 16,
    right: 16,
    zIndex: 999,
    backgroundColor: '#FF6B35',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  bannerTextCol: {
    flex: 1,
    marginLeft: 12,
  },
  fire: { fontSize: 28 },
  title: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: 'white',
  },
  sub: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
});

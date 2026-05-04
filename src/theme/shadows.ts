import { Platform, type ViewStyle } from 'react-native';

/** Soft lift — cards, chips */
export const shadowLift: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#1A2744',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
  },
  android: { elevation: 12 },
  default: {},
});

/** Primary CTA — warm orange glow */
export const shadowCTA: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
  },
  android: { elevation: 16 },
  default: {},
});

/** Selected pack tile — slightly stronger */
export const shadowPackActive: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
  },
  android: { elevation: 18 },
  default: {},
});

/**
 * App-wide “playful lesson app” surfaces (Duolingo-like: light, bordered, chunky CTAs).
 * Use tokens + `cardElevated` for panels; primary actions use `PrimaryButton`.
 */
import { Platform, type ViewStyle } from 'react-native';

export const DUO = {
  screen: '#FFF9F0',
  surface: '#FFFFFF',
  border: '#E5E5E5',
  /** Secondary action / links (Duolingo-style electric blue) */
  link: '#1CB0F6',
  linkDark: '#1899D6',
  muted: '#777777',
  mutedLight: '#AFAFAF',
  radiusMd: 16,
  radiusLg: 20,
  primary: '#FF6B35',
  primaryEdge: '#CC4A1A',
  pressTranslateY: 4,
  edgeWidth: 4,
} as const;

/** Standard floating card: white, 2px gray stroke, soft shadow */
export const cardElevated: ViewStyle = {
  backgroundColor: DUO.surface,
  borderWidth: 2,
  borderColor: DUO.border,
  borderRadius: DUO.radiusLg,
  ...Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
    },
    android: { elevation: 4 },
    default: {},
  }),
};

/** Empty-state / placeholder panels (dashed stroke, warm fill) */
export const softCardStyle: ViewStyle = {
  backgroundColor: '#FFFCF8',
  borderRadius: DUO.radiusLg,
  borderWidth: 2,
  borderStyle: 'dashed',
  borderColor: DUO.border,
};

/** Nested inset block inside another card (no heavy chrome) */
export const nestedCardStyle: ViewStyle = {
  backgroundColor: '#FFFCF8',
  borderRadius: DUO.radiusMd,
};

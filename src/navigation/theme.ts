import { DefaultTheme, DarkTheme } from '@react-navigation/native';
import { DUO } from '@/theme/duolingoStyle';

export const lightNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#FF6B3D',
    background: DUO.screen,
    card: DUO.surface,
    text: '#1A1F3A',
    border: DUO.border,
    notification: '#FF6B3D',
  },
};

export const darkNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#FF6B3D',
    background: '#1A1F3A',
    card: '#1A1F3A',
    text: '#ffffff',
    border: '#1A1F3A',
    notification: '#FF6B3D',
  },
};


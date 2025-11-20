import { DefaultTheme, DarkTheme } from '@react-navigation/native';

export const lightNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#4ea8ff',
    background: '#ffffff',
    card: '#ffffff',
    text: '#0f172a',
    border: '#e2e8f0',
    notification: '#4ea8ff',
  },
};

export const darkNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#4ea8ff',
    background: '#020617',
    card: '#0f172a',
    text: '#f1f5f9',
    border: '#1e293b',
    notification: '#4ea8ff',
  },
};


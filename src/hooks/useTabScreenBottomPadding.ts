import { useContext } from 'react';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Extra scroll/list padding so content clears the bottom tab bar + home indicator.
 * Returns only safe-area bottom when not inside a bottom tab screen (e.g. stack modals).
 */
export function useTabScreenBottomPadding(extra = 16): number {
  const tabBarH = useContext(BottomTabBarHeightContext);
  const insets = useSafeAreaInsets();
  const tab = typeof tabBarH === 'number' ? tabBarH : 0;
  return tab + insets.bottom + extra;
}

import { useEffect, type JSX } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  getSupabaseProjectRef,
  supabaseConfigError,
  supabaseConfigured,
} from '@/lib/supabase';
import AppNavigator from '@/navigation/AppNavigator';
import { hydrateActivitiesCache } from '@/services/activity';
import { hydrateFeedCache } from '@/services/feed';
import { hydrateJournalCache } from '@/services/journal';
import { hydrateMedicalCache } from '@/services/medical';
import { hydratePetsCache } from '@/services/pets';
import { hydrateRemindersCache } from '@/services/reminders';
import {
  getSession,
  restoreSession,
  signIn,
  signOut,
  signUp,
  subscribeToAuthChanges,
} from '@/services/auth';
import { useAppStore } from '@/state/appStore';
import {
  darkNavigationTheme,
  lightNavigationTheme,
} from '@/navigation/theme';

declare global {
  var __packstrideAuth:
    | {
        signUp: typeof signUp;
        signIn: typeof signIn;
        signOut: typeof signOut;
        getSession: typeof getSession;
        supabaseConfigured: boolean;
        supabaseConfigError: string | null;
        supabaseProjectRef: string;
      }
    | undefined;
}

function App(): JSX.Element {
  const colorScheme = useColorScheme();
  const authUser = useAppStore((state) => state.authUser);

  useEffect(() => {
    useAppStore.getState().resetDailyXPIfNeeded();
  }, []);

  useEffect(() => {
    void restoreSession();
    const unsubscribe = subscribeToAuthChanges();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!__DEV__) return;
    globalThis.__packstrideAuth = {
      signUp,
      signIn,
      signOut,
      getSession,
      supabaseConfigured,
      supabaseConfigError,
      supabaseProjectRef: getSupabaseProjectRef(),
    };
  }, []);

  useEffect(() => {
    if (!authUser?.id) return;
    void hydratePetsCache(authUser.id);
    void hydrateJournalCache(authUser.id);
    void hydrateActivitiesCache(authUser.id);
    void hydrateRemindersCache(authUser.id);
    void hydrateFeedCache(authUser.id);
    void hydrateMedicalCache(authUser.id);
  }, [authUser?.id]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer
          theme={
            colorScheme === 'dark' ? darkNavigationTheme : lightNavigationTheme
          }
        >
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;

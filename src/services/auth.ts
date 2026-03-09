import type { Session } from '@supabase/supabase-js';

import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/state/appStore';

const mapSessionUser = (session: Session | null) =>
  session?.user
    ? {
        id: session.user.id,
        email: session.user.email ?? '',
      }
    : null;

const syncAuthState = (session: Session | null) => {
  const store = useAppStore.getState();
  const nextUser = mapSessionUser(session);
  const hadAuthenticatedUser = Boolean(store.authUser?.id);
  if (!nextUser && hadAuthenticatedUser) {
    store.clearPetCache();
    store.clearJournalCache();
    store.clearActivityCache();
    store.clearRemindersCache();
    store.clearFeedCache();
    store.clearMedicalCache();
  }
  store.setAuthUser(nextUser);
  store.setAuthReady(true);
};

export const signUp = async (email: string, password: string) => {
  if (!supabaseConfigured) {
    throw new Error('Supabase is not configured.');
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  syncAuthState(data.session ?? null);
  return data;
};

export const signIn = async (email: string, password: string) => {
  if (!supabaseConfigured) {
    throw new Error('Supabase is not configured.');
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  syncAuthState(data.session ?? null);
  return data;
};

export const signOut = async () => {
  if (!supabaseConfigured) {
    useAppStore.getState().clearPetCache();
    useAppStore.getState().clearJournalCache();
    useAppStore.getState().clearActivityCache();
    useAppStore.getState().clearRemindersCache();
    useAppStore.getState().clearFeedCache();
    useAppStore.getState().clearMedicalCache();
    useAppStore.getState().clearAuthState();
    return;
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  useAppStore.getState().clearAuthState();
};

export const getSession = async () => {
  if (!supabaseConfigured) return null;
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session ?? null;
};

export const restoreSession = async () => {
  try {
    const session = await getSession();
    syncAuthState(session);
    return session;
  } catch {
    useAppStore.getState().clearAuthState();
    return null;
  }
};

export const subscribeToAuthChanges = () => {
  if (!supabaseConfigured) {
    useAppStore.getState().setAuthReady(true);
    return () => undefined;
  }
  const supabase = getSupabaseClient();
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    syncAuthState(session);
  });
  return () => data.subscription.unsubscribe();
};

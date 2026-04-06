import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseSupabaseProjectRefFromUrl } from '@/lib/supabaseUrl';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  SUPABASE_ANON_KEY as BUNDLED_SUPABASE_ANON_KEY,
  SUPABASE_URL as BUNDLED_SUPABASE_URL,
} from '@env';

const supabaseUrl =
  BUNDLED_SUPABASE_URL ??
  process.env.SUPABASE_URL ??
  process.env.EXPO_PUBLIC_SUPABASE_URL ??
  '';
const supabaseAnonKey =
  BUNDLED_SUPABASE_ANON_KEY ??
  process.env.SUPABASE_ANON_KEY ??
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
  '';

const missingVars: string[] = [];
if (!supabaseUrl) missingVars.push('SUPABASE_URL');
if (!supabaseAnonKey) missingVars.push('SUPABASE_ANON_KEY');

export const supabaseConfigError =
  missingVars.length > 0
    ? `Missing Supabase env vars: ${missingVars.join(', ')}`
    : null;

export const supabaseConfigured = missingVars.length === 0;

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export const getSupabaseClient = (): SupabaseClient => {
  if (!supabase) {
    throw new Error(supabaseConfigError ?? 'Supabase is not configured for mobile.');
  }
  return supabase;
};

export { parseSupabaseProjectRefFromUrl } from '@/lib/supabaseUrl';

export const getSupabaseProjectRef = () => parseSupabaseProjectRefFromUrl(supabaseUrl);

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      SUPABASE_URL?: string;
      SUPABASE_ANON_KEY?: string;
      EXPO_PUBLIC_SUPABASE_URL?: string;
      EXPO_PUBLIC_SUPABASE_ANON_KEY?: string;
    }
  }
}

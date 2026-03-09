import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';

export type UserProfile = {
  id: string;
  name?: string | null;
  avatar_url?: string | null;
  selected_pet_id?: string | null;
};

export const fetchUserProfile = async (userId: string): Promise<UserProfile | null> => {
  if (!supabaseConfigured) return null;
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as UserProfile | null;
};

export const upsertUserProfile = async (profile: UserProfile): Promise<UserProfile> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profile)
    .select('*')
    .single();
  if (error) throw error;
  return data as UserProfile;
};

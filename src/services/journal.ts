import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/state/appStore';

export type MobileJournalEntry = {
  id: string;
  petId: string;
  title: string;
  body: string;
  mood: string;
  timestamp: string;
  tags: string[];
  shared: boolean;
};

const mapJournalRow = (row: any): MobileJournalEntry => ({
  id: row.id,
  petId: row.pet_id,
  title: row.title,
  body: row.content ?? '',
  mood: row.category ?? 'General',
  timestamp: row.date ?? new Date().toISOString(),
  tags: row.tags ?? [],
  shared: Boolean(row.shared ?? false),
});

export const fetchJournalEntries = async (
  userId: string,
  petId?: string,
): Promise<MobileJournalEntry[]> => {
  if (!supabaseConfigured) return [];
  const supabase = getSupabaseClient();
  let query = supabase.from('journal_entries').select('*').eq('user_id', userId);
  if (petId) query = query.eq('pet_id', petId);
  const { data, error } = await query.order('date', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapJournalRow);
};

export const createJournalEntry = async (
  userId: string,
  payload: Omit<MobileJournalEntry, 'id'>,
): Promise<MobileJournalEntry> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('journal_entries')
    .insert({
      user_id: userId,
      pet_id: payload.petId,
      title: payload.title,
      content: payload.body,
      category: payload.mood,
      date: payload.timestamp,
      tags: payload.tags,
      shared: payload.shared,
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapJournalRow(data);
};

export const updateJournalEntry = async (
  userId: string,
  id: string,
  updates: Partial<Omit<MobileJournalEntry, 'id' | 'petId'>>,
): Promise<MobileJournalEntry> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('journal_entries')
    .update({
      title: updates.title,
      content: updates.body,
      category: updates.mood,
      date: updates.timestamp,
      tags: updates.tags,
      shared: updates.shared,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return mapJournalRow(data);
};

export const deleteJournalEntry = async (userId: string, id: string): Promise<void> => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('journal_entries').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
};

export const hydrateJournalCache = async (userId: string, petId?: string) => {
  const entries = await fetchJournalEntries(userId, petId);
  useAppStore.getState().setJournalEntries(entries);
  return entries;
};

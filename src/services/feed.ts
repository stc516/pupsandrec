import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';
import { useAppStore, type FeedPost } from '@/state/appStore';

const normalizeMedia = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
  }
  if (typeof value === 'string' && value.length > 0) {
    return [value];
  }
  return [];
};

const normalizePetIds = (value: unknown): string[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  const ids = value.filter((item): item is string => typeof item === 'string' && item.length > 0);
  return ids.length > 0 ? ids : undefined;
};

const mapFeedRow = (row: any): FeedPost => {
  const petIds = normalizePetIds(row.pet_ids);
  return {
    id: row.id,
    userId: row.user_id ?? undefined,
    petId: row.pet_id ?? petIds?.[0],
    petIds,
    journalEntryId: row.journal_entry_id ?? null,
    caption: row.caption ?? '',
    media: normalizeMedia(row.media),
    activityType: row.activity_type ?? null,
    createdAt: row.created_at ?? new Date().toISOString(),
  };
};

export const fetchFeedPosts = async (userId: string, petId?: string): Promise<FeedPost[]> => {
  if (!supabaseConfigured) return [];
  const supabase = getSupabaseClient();
  let query = supabase.from('feed_posts').select('*').eq('user_id', userId);
  if (petId) {
    query = query.or(`pet_id.eq.${petId},pet_ids.cs.{${petId}}`);
  }
  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapFeedRow);
};

export const createFeedPost = async (
  userId: string,
  payload: Omit<FeedPost, 'id'>,
): Promise<FeedPost> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('feed_posts')
    .insert({
      user_id: userId,
      pet_id: payload.petId ?? null,
      pet_ids: payload.petIds ?? null,
      journal_entry_id: payload.journalEntryId ?? null,
      caption: payload.caption,
      media: payload.media ?? [],
      activity_type: payload.activityType ?? null,
      created_at: payload.createdAt ?? new Date().toISOString(),
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapFeedRow(data);
};

export const updateFeedPost = async (
  userId: string,
  id: string,
  updates: Partial<Omit<FeedPost, 'id' | 'userId' | 'createdAt'>>,
): Promise<FeedPost> => {
  const supabase = getSupabaseClient();
  const payload: Record<string, unknown> = {};
  if (updates.petId !== undefined) payload.pet_id = updates.petId ?? null;
  if (updates.petIds !== undefined) payload.pet_ids = updates.petIds ?? null;
  if (updates.journalEntryId !== undefined) payload.journal_entry_id = updates.journalEntryId ?? null;
  if (updates.caption !== undefined) payload.caption = updates.caption;
  if (updates.media !== undefined) payload.media = updates.media;
  if (updates.activityType !== undefined) payload.activity_type = updates.activityType ?? null;

  const { data, error } = await supabase
    .from('feed_posts')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return mapFeedRow(data);
};

export const deleteFeedPost = async (userId: string, id: string): Promise<void> => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('feed_posts').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
};

export const hydrateFeedCache = async (userId: string, petId?: string) => {
  const posts = await fetchFeedPosts(userId, petId);
  useAppStore.getState().setFeedPosts(posts);
  return posts;
};

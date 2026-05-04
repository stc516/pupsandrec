import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';
import { useAppStore, type ActivityLog } from '@/state/appStore';

const KM_TO_MILES = 0.621371;

const mapActivityRow = (row: any): ActivityLog => ({
  id: row.id,
  petId: row.pet_id,
  type: row.type,
  dateISO: row.date,
  durationMinutes: row.duration_minutes ?? undefined,
  distanceMi:
    typeof row.distance_km === 'number' ? Number(row.distance_km) * KM_TO_MILES : undefined,
  notes: row.notes ?? undefined,
});

const toActivityInsert = (userId: string, payload: Omit<ActivityLog, 'id'>) => ({
  user_id: userId,
  pet_id: payload.petId,
  type: payload.type,
  date: payload.dateISO,
  duration_minutes: payload.durationMinutes ?? null,
  distance_km:
    typeof payload.distanceMi === 'number' ? Number(payload.distanceMi) / KM_TO_MILES : null,
  notes: payload.notes ?? null,
});

export const fetchActivities = async (userId: string, petId?: string): Promise<ActivityLog[]> => {
  if (!supabaseConfigured) return [];
  const supabase = getSupabaseClient();
  let query = supabase.from('activities').select('*').eq('user_id', userId);
  if (petId) query = query.eq('pet_id', petId);
  const { data, error } = await query.order('date', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapActivityRow);
};

export type CreateActivityResult = {
  activity: ActivityLog;
  xpEarned: number;
};

export const createActivity = async (
  userId: string,
  payload: Omit<ActivityLog, 'id'>,
): Promise<CreateActivityResult> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('activities')
    .insert(toActivityInsert(userId, payload))
    .select('*')
    .single();
  if (error) throw error;
  const activity = mapActivityRow(data);
  const xpEarned = useAppStore.getState().awardXP(payload.type);
  useAppStore.getState().checkAndUpdateStreak();
  return { activity, xpEarned };
};

export const updateActivity = async (
  userId: string,
  id: string,
  updates: Partial<Omit<ActivityLog, 'id' | 'petId'>>,
): Promise<ActivityLog> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('activities')
    .update({
      type: updates.type,
      date: updates.dateISO,
      duration_minutes: updates.durationMinutes ?? null,
      distance_km:
        typeof updates.distanceMi === 'number' ? Number(updates.distanceMi) / KM_TO_MILES : null,
      notes: updates.notes ?? null,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return mapActivityRow(data);
};

export const deleteActivity = async (userId: string, id: string): Promise<void> => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('activities').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
};

export const hydrateActivitiesCache = async (userId: string, petId?: string) => {
  const activities = await fetchActivities(userId, petId);
  useAppStore.setState((state) => ({
    activities: petId
      ? [...activities, ...state.activities.filter((activity) => activity.petId !== petId)]
      : activities,
  }));
  return activities;
};

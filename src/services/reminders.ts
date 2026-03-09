import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';
import { useAppStore, type Reminder } from '@/state/appStore';

const toISO = (dateValue?: string | null, timeValue?: string | null, fallback?: string | null) => {
  if (fallback) {
    const parsed = new Date(fallback);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  if (dateValue) {
    const candidate = `${dateValue}T${timeValue ?? '00:00'}:00`;
    const parsed = new Date(candidate);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
    const dateOnly = new Date(dateValue);
    if (!Number.isNaN(dateOnly.getTime())) return dateOnly.toISOString();
  }
  return new Date().toISOString();
};

const mapReminderRow = (row: any): Reminder => ({
  id: row.id,
  petId: row.pet_id,
  type: row.type ?? 'other',
  title: row.title,
  dateTimeISO: toISO(row.date, row.time, row.date_time ?? row.dateTime),
  recurrence: row.recurrence ?? undefined,
});

export const fetchReminders = async (userId: string, petId?: string): Promise<Reminder[]> => {
  if (!supabaseConfigured) return [];
  const supabase = getSupabaseClient();
  let query = supabase.from('reminders').select('*').eq('user_id', userId);
  if (petId) query = query.eq('pet_id', petId);
  const { data, error } = await query.order('date', { ascending: true }).order('time', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapReminderRow);
};

export const createReminder = async (
  userId: string,
  payload: Omit<Reminder, 'id'>,
): Promise<Reminder> => {
  const supabase = getSupabaseClient();
  const reminderDate = new Date(payload.dateTimeISO);
  const date = Number.isNaN(reminderDate.getTime())
    ? new Date().toISOString().slice(0, 10)
    : reminderDate.toISOString().slice(0, 10);
  const time = Number.isNaN(reminderDate.getTime())
    ? '09:00'
    : reminderDate.toISOString().slice(11, 16);
  const { data, error } = await supabase
    .from('reminders')
    .insert({
      user_id: userId,
      pet_id: payload.petId,
      title: payload.title,
      notes: payload.type,
      date,
      time,
      completed: false,
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapReminderRow(data);
};

export const updateReminder = async (
  userId: string,
  id: string,
  updates: Partial<Omit<Reminder, 'id' | 'petId'>>,
): Promise<Reminder> => {
  const supabase = getSupabaseClient();
  const reminderDate = updates.dateTimeISO ? new Date(updates.dateTimeISO) : null;
  const date = reminderDate && !Number.isNaN(reminderDate.getTime())
    ? reminderDate.toISOString().slice(0, 10)
    : undefined;
  const time = reminderDate && !Number.isNaN(reminderDate.getTime())
    ? reminderDate.toISOString().slice(11, 16)
    : undefined;
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (date !== undefined) payload.date = date;
  if (time !== undefined) payload.time = time;
  if (updates.type !== undefined) payload.notes = updates.type;

  const { data, error } = await supabase
    .from('reminders')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return mapReminderRow(data);
};

export const deleteReminder = async (userId: string, id: string): Promise<void> => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('reminders').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
};

export const hydrateRemindersCache = async (userId: string, petId?: string) => {
  const reminders = await fetchReminders(userId, petId);
  if (petId) {
    useAppStore.setState((state) => ({
      reminders: [...reminders, ...state.reminders.filter((reminder) => reminder.petId !== petId)],
    }));
  } else {
    useAppStore.getState().setReminders(reminders);
  }
  return reminders;
};

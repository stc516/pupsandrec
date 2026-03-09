import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';
import { useAppStore, type MedicalRecord } from '@/state/appStore';

const normalizeAttachments = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
  }
  if (typeof value === 'string' && value.length > 0) {
    return [value];
  }
  return [];
};

const mapMedicalRow = (row: any): MedicalRecord => ({
  id: row.id,
  userId: row.user_id ?? undefined,
  petId: row.pet_id,
  title: row.title ?? '',
  notes: row.notes ?? '',
  date: row.date ?? new Date().toISOString().slice(0, 10),
  type: row.type ?? 'other',
  medication: row.medication ?? undefined,
  dosage: row.dosage ?? undefined,
  veterinarian: row.veterinarian ?? undefined,
  attachments: normalizeAttachments(row.attachments),
});

export const fetchMedicalRecords = async (
  userId: string,
  petId?: string,
): Promise<MedicalRecord[]> => {
  if (!supabaseConfigured) return [];
  const supabase = getSupabaseClient();
  let query = supabase.from('medical_records').select('*').eq('user_id', userId);
  if (petId) query = query.eq('pet_id', petId);
  const { data, error } = await query.order('date', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapMedicalRow);
};

export const createMedicalRecord = async (
  userId: string,
  payload: Omit<MedicalRecord, 'id'>,
): Promise<MedicalRecord> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medical_records')
    .insert({
      user_id: userId,
      pet_id: payload.petId,
      title: payload.title,
      notes: payload.notes,
      date: payload.date,
      type: payload.type,
      medication: payload.medication ?? null,
      dosage: payload.dosage ?? null,
      veterinarian: payload.veterinarian ?? null,
      attachments: payload.attachments ?? [],
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapMedicalRow(data);
};

export const updateMedicalRecord = async (
  userId: string,
  id: string,
  updates: Partial<Omit<MedicalRecord, 'id' | 'userId' | 'petId'>>,
): Promise<MedicalRecord> => {
  const supabase = getSupabaseClient();
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.notes !== undefined) payload.notes = updates.notes;
  if (updates.date !== undefined) payload.date = updates.date;
  if (updates.type !== undefined) payload.type = updates.type;
  if (updates.medication !== undefined) payload.medication = updates.medication ?? null;
  if (updates.dosage !== undefined) payload.dosage = updates.dosage ?? null;
  if (updates.veterinarian !== undefined) payload.veterinarian = updates.veterinarian ?? null;
  if (updates.attachments !== undefined) payload.attachments = updates.attachments;

  const { data, error } = await supabase
    .from('medical_records')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return mapMedicalRow(data);
};

export const deleteMedicalRecord = async (userId: string, id: string): Promise<void> => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('medical_records').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
};

export const hydrateMedicalCache = async (userId: string, petId?: string) => {
  const records = await fetchMedicalRecords(userId, petId);
  useAppStore.setState((state) => ({
    medicalRecords: petId
      ? [...records, ...state.medicalRecords.filter((record) => record.petId !== petId)]
      : records,
  }));
  return records;
};

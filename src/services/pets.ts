import ImageCropPicker from 'react-native-image-crop-picker';
import { getSupabaseClient, supabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/state/appStore';
import type { PetProfile } from '@/types/pet';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1548192759-98c07c6632ce?auto=format&fit=crop&w=900&q=80';

const currentYear = new Date().getFullYear();

const birthdayFromAgeYears = (ageYears: number | null | undefined) => {
  if (typeof ageYears !== 'number' || Number.isNaN(ageYears) || ageYears < 0) {
    return '2020-01-01';
  }
  const year = Math.max(2000, currentYear - Math.floor(ageYears));
  return `${year}-01-01`;
};

const ageYearsFromBirthday = (birthday: string) => {
  const date = new Date(birthday);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  let years = now.getFullYear() - date.getFullYear();
  const beforeBirthday =
    now.getMonth() < date.getMonth() ||
    (now.getMonth() === date.getMonth() && now.getDate() < date.getDate());
  if (beforeBirthday) years -= 1;
  return Math.max(0, years);
};

const mapPetRow = (row: any, existing?: PetProfile): PetProfile => ({
  id: row.id,
  name: row.name ?? existing?.name ?? 'Unknown',
  breed: row.breed ?? existing?.breed ?? '',
  birthday: row.birthday ?? existing?.birthday ?? birthdayFromAgeYears(row.age_years),
  weightLbs: Number(row.weight_lbs ?? existing?.weightLbs ?? 0),
  notes: row.notes ?? existing?.notes ?? '',
  avatar: row.avatar_url || existing?.avatar || DEFAULT_AVATAR,
  color: row.color ?? existing?.color ?? 'Unknown',
  sex: row.sex ?? existing?.sex ?? 'female',
  gallery: row.gallery ?? existing?.gallery ?? [],
  achievements: row.achievements ?? existing?.achievements ?? [],
  level: Number(row.level ?? existing?.level ?? 1),
  title: row.title ?? existing?.title ?? 'New Pup',
  points: Number(row.points ?? existing?.points ?? 0),
  hometown: row.hometown ?? existing?.hometown ?? 'Unknown',
  favoriteParks: row.favorite_parks ?? existing?.favoriteParks ?? [],
  healthRecords: row.health_records ?? existing?.healthRecords ?? [],
});

const toPetInsert = (userId: string, pet: Omit<PetProfile, 'id'>) => ({
  user_id: userId,
  name: pet.name,
  breed: pet.breed,
  age_years: ageYearsFromBirthday(pet.birthday),
  notes: pet.notes,
  avatar_url: pet.avatar,
  health_records: pet.healthRecords,
});

export const fetchPets = async (userId: string): Promise<PetProfile[]> => {
  if (!supabaseConfigured) return [];
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  const existingById = useAppStore
    .getState()
    .pets.reduce<Record<string, PetProfile>>((acc, pet) => {
      acc[pet.id] = pet;
      return acc;
    }, {});
  return (data ?? []).map((row) => mapPetRow(row, existingById[row.id]));
};

export const createPet = async (userId: string, pet: Omit<PetProfile, 'id'>): Promise<PetProfile> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('pets')
    .insert(toPetInsert(userId, pet))
    .select('*')
    .single();
  if (error) throw error;
  return mapPetRow(data, { ...pet, id: data.id });
};

export const updatePet = async (
  userId: string,
  petId: string,
  updates: Partial<Omit<PetProfile, 'id'>>,
): Promise<PetProfile> => {
  const supabase = getSupabaseClient();
  const payload: Record<string, unknown> = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.breed !== undefined) payload.breed = updates.breed;
  if (updates.birthday !== undefined) payload.age_years = ageYearsFromBirthday(updates.birthday);
  if (updates.notes !== undefined) payload.notes = updates.notes;
  if (updates.avatar !== undefined) payload.avatar_url = updates.avatar;
  if (updates.healthRecords !== undefined) payload.health_records = updates.healthRecords;

  const existing = useAppStore.getState().pets.find((pet) => pet.id === petId);
  const { data, error } = await supabase
    .from('pets')
    .update(payload)
    .eq('id', petId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return mapPetRow(data, existing);
};

export const deletePet = async (userId: string, petId: string): Promise<void> => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('pets').delete().eq('id', petId).eq('user_id', userId);
  if (error) throw error;
};

/**
 * Opens the device photo library with a square crop UI, uploads the result to
 * Supabase Storage (avatars/{userId}/{petId}.jpg), saves the public URL to the
 * pets table, and returns the fully updated PetProfile.
 *
 * Throws with { code: 'E_PICKER_CANCELLED' } if the user cancels — callers
 * should swallow that case silently.
 */
export const uploadPetAvatar = async (userId: string, petId: string): Promise<PetProfile> => {
  const image = await ImageCropPicker.openPicker({
    width: 800,
    height: 800,
    cropping: true,
    mediaType: 'photo',
  });

  const response = await fetch(image.path);
  const blob = await response.blob();

  const supabase = getSupabaseClient();
  const storagePath = `${userId}/${petId}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: true });

  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(storagePath);

  return updatePet(userId, petId, { avatar: urlData.publicUrl });
};

export const hydratePetsCache = async (userId: string) => {
  const pets = await fetchPets(userId);
  const currentActivePetId = useAppStore.getState().activePetId;
  const hasCurrent = pets.some((pet) => pet.id === currentActivePetId);
  useAppStore.setState({
    pets,
    activePetId: hasCurrent ? currentActivePetId : pets[0]?.id ?? '',
  });
  return pets;
};

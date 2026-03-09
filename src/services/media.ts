import { getSupabaseClient } from '@/lib/supabase';

type UploadOptions = {
  bucket?: string;
  contentType?: string;
  upsert?: boolean;
};

export const uploadFileFromUri = async (
  path: string,
  fileUri: string,
  options: UploadOptions = {},
) => {
  const supabase = getSupabaseClient();
  const bucket = options.bucket ?? 'pet-avatars';
  const contentType = options.contentType ?? 'image/jpeg';
  const upsert = options.upsert ?? true;

  const response = await fetch(fileUri);
  const blob = await response.blob();
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType,
    upsert,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

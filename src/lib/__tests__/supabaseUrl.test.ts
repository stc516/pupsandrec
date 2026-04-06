import { parseSupabaseProjectRefFromUrl } from '@/lib/supabaseUrl';

describe('parseSupabaseProjectRefFromUrl', () => {
  it('extracts ref from standard Supabase URL', () => {
    expect(parseSupabaseProjectRefFromUrl('https://abcdefghijklmnop.supabase.co')).toBe('abcdefghijklmnop');
  });

  it('returns empty string for invalid URL', () => {
    expect(parseSupabaseProjectRefFromUrl('not-a-url')).toBe('');
  });

  it('handles trailing path', () => {
    expect(parseSupabaseProjectRefFromUrl('https://myproj.supabase.co/rest/v1/')).toBe('myproj');
  });
});

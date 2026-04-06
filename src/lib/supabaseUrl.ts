/** Pure helper — extracts Supabase project ref from a project URL (for tests and tooling). */
export function parseSupabaseProjectRefFromUrl(url: string): string {
  try {
    const host = new URL(url).host;
    return host.split('.')[0] ?? '';
  } catch {
    return '';
  }
}

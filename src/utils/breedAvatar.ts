/**
 * Placeholder glyph when no photo URL. One consistent mark everywhere (except pack “All dogs”).
 */
export function getBreedEmoji(breed: string): string {
  const b = breed.trim();
  if (!b) return '🐕';
  if (/^all\s*dogs?$/i.test(b) || /^pack$/i.test(b)) return '🐾';
  return '🐕';
}

export function hasRenderableAvatarUrl(avatar: string | undefined): boolean {
  const u = avatar?.trim();
  return Boolean(u && /^https?:\/\//i.test(u));
}

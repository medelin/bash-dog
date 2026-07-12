/**
 * Normalize a raw tag name into a canonical `{ name, slug }` pair.
 *
 * Both `tags.name` and `tags.slug` are unique columns; deriving both from
 * the same lowercase, trimmed base keeps every submit path (web form, v1
 * agent API) producing identical rows for the same input tag instead of
 * silently creating near-duplicate tags with mismatched slugs.
 */
export function normalizeTag(rawName: string): { name: string; slug: string } {
  const lower = rawName.trim().toLowerCase()
  const slug = lower.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tag'
  return { name: lower, slug }
}

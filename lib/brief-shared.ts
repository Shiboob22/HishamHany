// Pure brief rules shared by the browser store (lib/brief.ts) and /api/contact.
export const BRIEF_MAX = 12
export const SLUG = /^[a-z0-9-]{1,120}$/

/** Stored text to a clean slug list: strings only, valid shape, unique, capped. */
export function parseBrief(raw: string | null): string[] {
  try {
    const v = JSON.parse(raw ?? '[]')
    if (!Array.isArray(v)) return []
    return Array.from(new Set(v.filter((s): s is string => typeof s === 'string' && SLUG.test(s)))).slice(0, BRIEF_MAX)
  } catch {
    return []
  }
}

/** What the brief UI needs to show a series. Built on the server, passed down as props. */
export interface BriefEntry {
  slug: string
  /** Title and subtitle as one name. */
  name: string
  /** Route A credit: NAME · YEAR. */
  credit: string
  src: string
}

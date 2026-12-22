import { useSyncExternalStore } from 'react'
import { BRIEF_MAX, SLUG, parseBrief } from '@/lib/brief-shared'

// The visitor's brief: the series they marked "+ Brief" while browsing.
// Kept in localStorage as a JSON array of project slugs, shared across tabs.
const KEY = 'hh-brief'
const EMPTY: string[] = []

let raw: string | null = null
let cache: string[] = EMPTY
const listeners = new Set<() => void>()

function read(): string | null {
  try { return window.localStorage.getItem(KEY) } catch { return raw }
}

function snapshot(): string[] {
  const now = read()
  if (now !== raw) { raw = now; cache = parseBrief(now); if (!cache.length) cache = EMPTY }
  return cache
}

function write(next: string[]) {
  raw = next.length ? JSON.stringify(next) : null
  cache = next.length ? next : EMPTY
  try {
    if (raw) window.localStorage.setItem(KEY, raw)
    else window.localStorage.removeItem(KEY)
  } catch { /* private mode: the brief lives for this page view only */ }
  listeners.forEach((l) => l())
}

/** Adds or removes a slug. Returns false when the brief is full and the add was refused. */
export function toggleBrief(slug: string): boolean {
  const cur = snapshot()
  if (cur.includes(slug)) { write(cur.filter((s) => s !== slug)); return true }
  if (cur.length >= BRIEF_MAX || !SLUG.test(slug)) return false
  write([...cur, slug])
  return true
}

export function clearBrief() { write(EMPTY) }

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) cb() }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage) }
}

/** Slugs in the brief. Empty on the server and on first paint, then the stored list. */
export function useBrief(): string[] {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY)
}

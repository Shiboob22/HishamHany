import type { FeatureKey } from '@/lib/projects'

/**
 * Placement metadata for case-study feature slots. Kept free of 'use client'
 * so server components (the case-study page) can call featuresFor() during
 * static generation — importing it from the client FeatureSlot module would
 * hand the server a client-reference proxy instead of a function.
 */
export const FEATURE_PLACEMENTS: Record<FeatureKey, 'meta' | 'after-gallery'> = {
  'mercedes-logo-3d': 'meta',
  'volkswagen-logo-3d': 'meta',
}

/** CC BY 4.0 attribution the logo models require, from each GLB's own metadata. */
export const FEATURE_CREDITS: Record<FeatureKey, { title: string; author: string; source: string }> = {
  'mercedes-logo-3d': {
    title: 'Mercedes Logo',
    author: 'amitesh',
    source: 'https://sketchfab.com/3d-models/mercedes-logo-d97cd86860d545aab694af597a7fd316',
  },
  'volkswagen-logo-3d': {
    title: 'Volkswagen Logo',
    author: 'chamathpzoysa',
    source: 'https://sketchfab.com/3d-models/volkswagen-logo-093ede0942f9466cbd2d0637699b1df1',
  },
}

/** Keys from `features` that belong in the given placement. */
export function featuresFor(
  keys: readonly FeatureKey[] | undefined,
  placement: 'meta' | 'after-gallery'
): FeatureKey[] {
  return (keys ?? []).filter((k) => FEATURE_PLACEMENTS[k] === placement)
}

/**
 * The scroll scene that opens each project's gallery, chosen by subject. The
 * photos are hand-picked: tall ones only where the scene shows several side by
 * side, centred subjects where a phone crops a landscape to its middle.
 */
export type SceneKind = 'beam' | 'strips' | 'burst' | 'film' | 'push'

export interface Scene {
  kind: SceneKind
  /** End of each photo's path without its extension, in the order they appear. */
  frames: string[]
  /** push: the point (x%, y%) the camera goes through, one per frame; the last only stays in view. */
  through?: [number, number][]
  /** push: corner radii of the opening, e.g. an arch or the mouth of a jar. */
  opening?: string
  /** How far down a tall cover starts (0 top, 1 foot), where the face is not at the top. */
  coverFrom?: number
  /** Side of the cover (0 left, 100 right) a phone keeps, where the subject is off centre. */
  coverX?: number
}

export const scenes: Record<string, Scene> = {
  // Cars: a light travels over the bodywork in the dark.
  'mercedes-benz-gle-450-detail-study': { kind: 'beam', frames: ['-037'] },
  'seat-ibiza-dealer-campaign': { kind: 'beam', frames: ['-004', '-003', '-002'] },
  'volkswagen-jetta-showroom-campaign': { kind: 'beam', frames: ['-029'], coverX: 33 },
  'glide-electric-scooter-launch': { kind: 'beam', frames: ['-027', '-022', '-020'] },

  // Glitch Goods: photos shuffled in strips, then locked into place.
  'glitch-goods-street-edition': { kind: 'strips', frames: ['-008', '-010'] },
  'glitch-goods-germany-tour-editorial': { kind: 'strips', frames: ['-020', '-018', '-023'] },
  'glitch-goods-party-till-die-capsule': { kind: 'strips', frames: ['-003', '-005', '-007'], coverFrom: 0.22 },
  'glitch-goods-monochrome-color-study': { kind: 'strips', frames: ['-024', '-018', '-017'] },
  'glitch-goods-kanta-product-story': { kind: 'strips', frames: ['-002', '-003', '-008'] },
  'glitch-goods-circle-kk-capsule': { kind: 'strips', frames: ['-005', '-007', '-009'], coverFrom: 0.18 },
  'glitch-goods-accessories-campaign': { kind: 'strips', frames: ['-008', '-006', '-014'] },

  // Kids and parties: a burst of frames, flipped like a pocket flip-book.
  'baby-gang-childrenswear-campaign': { kind: 'burst', frames: ['-014', '-005', '-020', '-025', '-011', '-035', '-036', '-040'], coverFrom: 0.4, coverX: 100 },
  'ayman-and-salma-private-celebration': { kind: 'burst', frames: ['event-001', 'party-004', 'event-002', 'party-015', 'party-022'] },

  // Events and construction: the roll of film runs past.
  'isis-festival-press-coverage': { kind: 'film', frames: ['-002', '-003', '-004', '-005'], coverX: 25 },
  'binghatti-cairo-launch-activation': { kind: 'film', frames: ['-005', '-008', '-010', '-013', '-015', '-019', '-021', '-022'] },
  'ei-cons-construction-on-site-documentary': { kind: 'film', frames: ['-002', '-004', '-013', '-014', '-016', '-028', '-039', '-042'] },
  'cairo-international-festival-experimental-theatre-29th-edition': { kind: 'film', frames: ['-001', '-005', '-006', '-009', '-010', '-011', '-012'], coverX: 68 },

  // Architecture and clay: the camera goes through one photo into the next.
  'new-administrative-capital-architectural-editorial': {
    kind: 'push', frames: ['-025', '-008', '-007'], through: [[50, 78], [57, 62], [50, 50]], opening: '50% 50% 0% 0%',
  },
  'hands-of-clay-documentary-essay': {
    kind: 'push', frames: ['-006', '-005', '-009'], through: [[37, 35], [80, 69], [80, 50]], opening: '50% 50% 50% 50%', coverX: 90,
  },

  // Restaurant: in through the brick arches, from one room to the next.
  'mare-social-restaurant-and-bar': {
    kind: 'push', frames: ['-002', '-003', '-004'], through: [[39, 62], [84, 60], [30, 50]], opening: '50% 50% 0% 0%', coverX: 33,
  },
}

/** The scene's photos, picked out of the project's image URLs. */
export function sceneImages(scene: Scene | undefined, pool: string[]): string[] {
  if (!scene) return []
  return scene.frames.flatMap((f) => pool.find((src) => src.replace(/\.\w+$/, '').endsWith(f)) ?? [])
}

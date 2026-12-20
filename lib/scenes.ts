// Layered plates: every layer is a full 2000x1333 canvas, registered to the same
// frame, so stacking them at inset 0 rebuilds the photograph. `y` is the start
// offset in % of the frame height (vertical travel only); `at`/`dur` place the
// move on the pinned scroll span (0..1). `last` layers are the front plane.
export interface SceneLayer {
  src: string
  y: number
  at: number
  dur: number
  alt?: string
}
export interface Scene {
  floor: string
  layers: SceneLayer[]
  /** Soft contact shadow under the subject, for cutouts that float on a clean plate. */
  shadow?: boolean
}

const L = '/images/layers/'

export const SCENES: Record<'mercedes' | 'seat' | 'vw', Scene> = {
  mercedes: {
    floor: `${L}merc-grille.webp`,
    layers: [
      { src: `${L}merc-disc.webp`, y: 30, at: 0.05, dur: 0.3 },
      { src: `${L}merc-star.webp`, y: -34, at: 0.3, dur: 0.35 },
      { src: `${L}merc-bezel.webp`, y: -22, at: 0.55, dur: 0.3 },
    ],
  },
  seat: {
    floor: `${L}seat-floor.webp`,
    layers: [
      { src: `${L}seat-car.webp`, y: 14, at: 0.04, dur: 0.38 },
      { src: `${L}seat-logo.webp`, y: -6, at: 0.4, dur: 0.2 },
      { src: `${L}seat-plate.webp`, y: 40, at: 0.55, dur: 0.25 },
    ],
  },
  vw: {
    floor: `${L}vw-floor.webp`,
    shadow: true,
    layers: [
      { src: `${L}vw-car.webp`, y: 10, at: 0.04, dur: 0.38 },
      { src: `${L}vw-wheels.webp`, y: 26, at: 0.35, dur: 0.3 },
      { src: `${L}vw-plate.webp`, y: 40, at: 0.6, dur: 0.25 },
    ],
  },
}

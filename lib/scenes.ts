// Layered plates: every layer is a full-canvas image (3:2, or 2:3 when `tall`), registered to the same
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
  /** Portrait 2:3 canvas: full width, the frame pans vertically through the screen. */
  tall?: boolean
}

const L = '/images/layers/'

export const SCENES: Record<'mercedes' | 'seat' | 'vw' | 'capital' | 'glitch' | 'clay' | 'glide', Scene> = {
  mercedes: {
    floor: `${L}merc-grille.webp`,
    layers: [
      { src: `${L}merc-disc.webp`, y: 80, at: 0.04, dur: 0.3 },
      { src: `${L}merc-star.webp`, y: -90, at: 0.28, dur: 0.35 },
      { src: `${L}merc-bezel.webp`, y: -70, at: 0.55, dur: 0.3 },
    ],
  },
  seat: {
    floor: `${L}seat-floor.webp`,
    layers: [
      { src: `${L}seat-car.webp`, y: 45, at: 0.04, dur: 0.38 },
      { src: `${L}seat-logo.webp`, y: -6, at: 0.4, dur: 0.2 },
      { src: `${L}seat-plate.webp`, y: 90, at: 0.55, dur: 0.25 },
    ],
  },
  vw: {
    floor: `${L}vw-floor.webp`,
    shadow: true,
    layers: [
      { src: `${L}vw-car.webp`, y: 40, at: 0.04, dur: 0.38 },
      { src: `${L}vw-wheels.webp`, y: 80, at: 0.33, dur: 0.3 },
      { src: `${L}vw-plate.webp`, y: 100, at: 0.6, dur: 0.25 },
    ],
  },
  capital: {
    floor: `${L}cap-sky.webp`,
    layers: [
      { src: `${L}cap-building.webp`, y: 45, at: 0.04, dur: 0.3 },
      { src: `${L}cap-colonnade.webp`, y: 70, at: 0.26, dur: 0.3 },
      { src: `${L}cap-palms.webp`, y: -60, at: 0.5, dur: 0.25 },
      { src: `${L}cap-road.webp`, y: 100, at: 0.62, dur: 0.25 },
    ],
  },
  glitch: {
    floor: `${L}glitch-painting.webp`,
    layers: [
      { src: `${L}glitch-sweater.webp`, y: 70, at: 0.04, dur: 0.3 },
      { src: `${L}glitch-head.webp`, y: -90, at: 0.3, dur: 0.3 },
      { src: `${L}glitch-marks.webp`, y: -40, at: 0.58, dur: 0.25 },
    ],
  },
  clay: {
    floor: `${L}clay-room.webp`,
    layers: [
      { src: `${L}clay-wheel.webp`, y: 60, at: 0.04, dur: 0.3 },
      { src: `${L}clay-jug.webp`, y: -70, at: 0.28, dur: 0.3 },
      { src: `${L}clay-man.webp`, y: 80, at: 0.5, dur: 0.35 },
    ],
  },
  glide: {
    floor: `${L}glide-asphalt.webp`,
    tall: true,
    layers: [
      { src: `${L}glide-seat.webp`, y: -70, at: 0.04, dur: 0.3 },
      { src: `${L}glide-nose.webp`, y: 80, at: 0.3, dur: 0.35 },
      { src: `${L}glide-stickers.webp`, y: -15, at: 0.64, dur: 0.2 },
    ],
  },
}

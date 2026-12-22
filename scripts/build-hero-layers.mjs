#!/usr/bin/env node
/**
 * One-time asset prep for the home hero (components/HeroDomeParallax.tsx).
 *
 *   node scripts/build-hero-layers.mjs <dir with the four exported layers>
 *
 * The exported layers supply the cutout mattes, but their pixels were redrawn by
 * an image model and the inscriptions (Qur'anic text) are garbled. So every
 * visible pixel comes from the original photograph, which registers 1:1 with the
 * exports; the exported inpaint is kept only where the chandelier hid the
 * architecture. Nothing is cropped or moved: all four files share one canvas.
 */
import sharp from 'sharp'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const src = process.argv[2]
if (!src) throw new Error('Usage: node scripts/build-hero-layers.mjs <layers dir>')
const IMAGES = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/images')
const PHOTO = path.join(IMAGES, 'New capital/NewCapital_architecture- Hero.JPG')
const OUT = path.join(IMAGES, 'hero/new-capital')
const W = 3000
const H = 1998 // 1.5x the 2000x1332 exports
const N = W * H
/** Mid keeps this many rows under the frieze edge: more than the 30px the two ever part. */
const UNDERLAP = 72

const fit = (s) => s.resize(W, H, { fit: 'fill' })
const rgba = (file) => fit(sharp(path.join(src, file)).ensureAlpha()).raw().toBuffer()
const plane = (buf) => sharp(buf, { raw: { width: W, height: H, channels: 1 } })
const single = (s) => s.toColourspace('b-w').raw().toBuffer()
const alphaOf = (buf) => Uint8Array.from({ length: N }, (_, i) => buf[i * 4 + 3])

/** Pull a hard architectural edge in by about 1px and drop its semi-transparent fringe. */
const choke = async (a) => (await single(plane(a).blur(1.5))).map((v) => Math.min(255, Math.max(0, (v - 128) * 2)))

const photo = await fit(sharp(PHOTO).rotate().removeAlpha().toColourspace('srgb')).raw().toBuffer()
const [bg, mid, hero, fg] = await Promise.all(
  ['dome-bg.jpg', 'muqarnas-mid.webp', 'chandelier-hero.webp', 'frieze-fg.webp'].map(rgba),
)
const heroA = alphaOf(hero)
const fgA = await choke(alphaOf(fg))
const midA = await choke(alphaOf(mid))
for (let i = UNDERLAP * W; i < N; i++) midA[i] = (midA[i] * (255 - fgA[i - UNDERLAP * W])) / 255

// 255 where the photograph shows the chandelier: use the inpaint there. Grown well past the matte,
// which is tight and misses lantern rims, but never into the basmala band below row 1596.
const grown = (await single(plane(heroA.map((v) => (v > 8 ? 255 : 0))).blur(12))).map((v) => (v > 12 ? 255 : 0))
const hidden = (await single(plane(grown).blur(4))).fill(0, 1596 * W)

/** photo -> layer pixels by weight (0..255), with an optional alpha plane. */
const mix = (layer, weight, alpha) => {
  const ch = alpha ? 4 : 3
  const out = Buffer.alloc(N * ch)
  for (let i = 0; i < N; i++) {
    const w = weight(i) / 255
    for (let c = 0; c < 3; c++) out[i * ch + c] = photo[i * 3 + c] * (1 - w) + layer[i * 4 + c] * w
    if (alpha) out[i * ch + 3] = alpha[i]
  }
  return sharp(out, { raw: { width: W, height: H, channels: ch } })
}

const layers = {
  'dome-bg': mix(bg, (i) => hidden[i]),
  'muqarnas-mid': mix(mid, (i) => hidden[i], midA),
  // Its soft edge keeps the exported, already decontaminated colour. No choke: the chains are 1-2px wide.
  'chandelier-hero': mix(hero, (i) => 255 - Math.max(0, heroA[i] - 200) * (255 / 55), heroA),
  'frieze-fg': mix(fg, () => 0, fgA),
}
await Promise.all(Object.entries(layers).map(async ([name, img]) => {
  const file = path.join(OUT, `${name}.webp`)
  await img.webp({ quality: 84, alphaQuality: 100 }).toFile(file)
  const m = await sharp(file).metadata()
  if (m.width !== W || m.height !== H) throw new Error(`${name}: ${m.width}x${m.height}, expected ${W}x${H}`)
  console.log(`${name}.webp ${m.width}x${m.height}`)
}))

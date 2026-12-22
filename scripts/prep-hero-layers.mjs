// One-time asset prep for the New Capital hero depth stack.
//   node scripts/prep-hero-layers.mjs <bg> <mid> <hero> <fg>
// Writes public/hero/new-capital/{dome-bg.jpg, muqarnas-mid.png, chandelier-hero.png, frieze-fg.png}.
// Nothing is cropped or resized: every layer keeps its (0, 0) registration, and
// the script fails unless all four share the same width and height.
// The frieze is cut out of the mid layer (mid alpha × (1 − fg alpha)) so the two
// never double up along their shared band.
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const [bgIn, midIn, heroIn, fgIn] = process.argv.slice(2)
if (!fgIn) throw new Error('usage: prep-hero-layers.mjs <bg> <mid> <hero> <fg>')
const out = join(process.cwd(), 'public/hero/new-capital')
mkdirSync(out, { recursive: true })

const raw = (f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const [bg, mid, hero, fg] = await Promise.all([bgIn, midIn, heroIn, fgIn].map(raw))
const { width, height } = bg.info
for (const [name, l] of Object.entries({ mid, hero, fg }))
  if (l.info.width !== width || l.info.height !== height)
    throw new Error(`${name} is ${l.info.width}×${l.info.height}, bg is ${width}×${height}: layers out of registration`)

for (let i = 3; i < mid.data.length; i += 4) mid.data[i] = Math.round((mid.data[i] * (255 - fg.data[i])) / 255)

const png = (l, file) => sharp(l.data, { raw: l.info }).png({ compressionLevel: 9, effort: 10 }).toFile(join(out, file))
await Promise.all([
  sharp(bgIn).jpeg({ quality: 88, mozjpeg: true }).toFile(join(out, 'dome-bg.jpg')),
  png(mid, 'muqarnas-mid.png'),
  png(hero, 'chandelier-hero.png'),
  png(fg, 'frieze-fg.png'),
])

const metas = await Promise.all(['dome-bg.jpg', 'muqarnas-mid.png', 'chandelier-hero.png', 'frieze-fg.png'].map((f) => sharp(join(out, f)).metadata()))
if (!metas.every((m) => m.width === width && m.height === height)) throw new Error('output dimensions drifted')
console.log(`hero layers written to ${out} at ${width}×${height}`)

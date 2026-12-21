#!/usr/bin/env node
/**
 * gen-depth-layer.mjs — extract one depth plane from a source image with Gemini.
 *
 *   node scripts/gen-depth-layer.mjs --scene <scene> --input <image> \
 *     --prompt "<depth plane, e.g. foreground figure only, transparent elsewhere>" \
 *     [--name <layer>] [--force]
 *
 * Writes public/layers/<scene>/<name>.png at the source's exact pixel size, so
 * every layer stacks pixel-aligned over the original. Reads GEMINI_API_KEY (and
 * optional GEMINI_IMAGE_MODEL) from the environment or .env.
 */
import sharp from 'sharp'
import { mkdir, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const API = 'https://generativelanguage.googleapis.com/v1beta/models'
// Aspect ratios the Gemini image API accepts.
export const GEMINI_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9']

/** Closest supported ratio to w:h, compared in log space so 2:1 and 1:2 are symmetric. */
export function nearestRatio(w, h) {
  const target = Math.log(w / h)
  const dist = (r) => { const [a, b] = r.split(':').map(Number); return Math.abs(Math.log(a / b) - target) }
  return GEMINI_RATIOS.reduce((best, r) => (dist(r) < dist(best) ? r : best))
}

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48)

async function main() {
  const { values: a } = parseArgs({
    options: {
      scene: { type: 'string' }, input: { type: 'string' }, prompt: { type: 'string' },
      name: { type: 'string' }, force: { type: 'boolean', default: false },
    },
  })
  if (!a.scene || !a.input || !a.prompt) {
    console.error('Usage: node scripts/gen-depth-layer.mjs --scene <scene> --input <image> --prompt "<depth plane>" [--name <layer>] [--force]')
    process.exit(1)
  }
  if (existsSync(path.join(ROOT, '.env'))) process.loadEnvFile(path.join(ROOT, '.env'))
  const key = process.env.GEMINI_API_KEY
  if (!key || key === 'your-google-ai-studio-key') throw new Error('Set GEMINI_API_KEY in .env (see .env.example)')
  const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-3'

  const scene = slug(a.scene)
  const outDir = path.join(ROOT, 'public', 'layers', scene)
  const outFile = path.join(outDir, `${slug(a.name || a.prompt)}.png`)
  if (existsSync(outFile) && !a.force) throw new Error(`${path.relative(ROOT, outFile)} exists; pass --force to overwrite`)

  // Normalise to PNG with EXIF rotation applied, so dims match what the browser shows.
  const src = await sharp(await readFile(a.input)).rotate().png().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = src.info
  const ratio = nearestRatio(W, H)
  console.log(`source   ${W}x${H} (${(W / H).toFixed(4)})  -> requesting ${ratio} from ${model}`)

  const res = await fetch(`${API}/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [
        { inlineData: { mimeType: 'image/png', data: src.data.toString('base64') } },
        { text: `${a.prompt}\n\nKeep the exact framing, camera position and scale of the input image; do not crop, zoom or shift anything. Make every area outside this depth plane fully transparent.` },
      ] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ratio } },
    }),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${json.error?.message ?? res.statusText}`)
  const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
  if (!part) throw new Error(`No image in response (finishReason: ${json.candidates?.[0]?.finishReason ?? 'unknown'})`)

  const raw = Buffer.from(part.inlineData.data, 'base64')
  const rawMeta = await sharp(raw).metadata()
  console.log(`gemini   ${rawMeta.width}x${rawMeta.height} (${(rawMeta.width / rawMeta.height).toFixed(4)})`)

  // Centre-cover back onto the source canvas: equal ratios scale cleanly, a near-ratio trims the overflow evenly.
  await mkdir(outDir, { recursive: true })
  const out = await sharp(raw).ensureAlpha().resize(W, H, { fit: 'cover', position: 'centre' }).png().toFile(outFile)
  console.log(`layer    ${out.width}x${out.height}  -> ${path.relative(ROOT, outFile)}`)
  if (out.width !== W || out.height !== H) throw new Error('Layer size does not match source')
  const alpha = (await sharp(outFile).stats()).channels[3]
  if (alpha.min === 255) console.warn('warning  layer is fully opaque: the model returned no transparency')
  if (Math.abs(rawMeta.width / rawMeta.height - W / H) > 0.01) {
    console.warn(`warning  source ${(W / H).toFixed(4)} is not a Gemini ratio; edges were trimmed to fit, check alignment`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((e) => { console.error(e.message); process.exit(1) })
}

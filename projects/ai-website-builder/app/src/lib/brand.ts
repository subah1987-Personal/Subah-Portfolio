// The simulated AI. It makes real decisions from what people upload (colors
// are read from image pixels, a logo is detected from file names) so the
// prototype reacts to their input, without any network calls or API keys.

import { board as boardCopy, account } from '../content/copy'
import { defaultPalette, fonts, templateById } from '../content/templates'
import type { AppState, BrandBoard, Palette } from '../types'
import { hexToRgb, hslToHex, rgbToHex, rgbToHsl } from './color'

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

let counter = 0
export const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`

/** A file counts as a logo if it's named like one, or is a small image. */
export function looksLikeLogo(file: { name: string; type: string; size: number }): boolean {
  if (/logo|mark|icon|wordmark/i.test(file.name)) return true
  return file.type === 'image/svg+xml' && file.size < 200 * 1024
}

export function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))}KB`
}

/** Builds a 5-color palette (background to ink) around the seed colors. */
export function paletteFromSeeds(seeds: string[]): Palette {
  const hsl = seeds.map((s) => rgbToHsl(...hexToRgb(s)))
  const accent = [...hsl].sort((a, b) => b[1] - a[1])[0]
  const [h, s] = accent
  return [
    hslToHex(h, Math.min(s, 0.35), 0.97),
    hslToHex(h, Math.min(s, 0.12), 0.78),
    hslToHex(h, Math.min(s, 0.55), 0.78),
    hslToHex(h, Math.max(s, 0.4), 0.5),
    hslToHex(h, Math.min(s, 0.45), 0.24),
  ]
}

async function dominantColors(dataUrl: string): Promise<string[]> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image()
    i.onload = () => resolve(i)
    i.onerror = reject
    i.src = dataUrl
  })
  const size = 48
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return []
  ctx.drawImage(img, 0, 0, size, size)
  const { data } = ctx.getImageData(0, 0, size, size)
  const buckets = new Map<string, { n: number; r: number; g: number; b: number }>()
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]]
    if (a < 128) continue
    const [, s, l] = rgbToHsl(r, g, b)
    if (l > 0.93 || l < 0.06 || s < 0.12) continue
    const key = `${r >> 5}${g >> 5}${b >> 5}`
    const k = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    k.n++
    k.r += r
    k.g += g
    k.b += b
    buckets.set(key, k)
  }
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((c) => rgbToHex(c.r / c.n, c.g / c.n, c.b / c.n))
}

export async function createBrandBoard(state: AppState): Promise<BrandBoard> {
  const template = state.path === 'template' ? templateById(state.templateId) : undefined
  const images = [
    ...state.assets.filter((a) => a.status === 'uploaded' && a.dataUrl),
    ...state.references.filter((r) => r.status === 'uploaded' && r.dataUrl),
  ]
  const logo = state.assets.find((a) => a.isLogo && a.status === 'uploaded' && a.dataUrl)

  let palette: Palette = template?.palette ?? defaultPalette
  let paletteSource: BrandBoard['paletteSource'] = template ? 'template' : 'default'
  if (!template && images.length) {
    const seeds = (await Promise.all(images.slice(0, 4).map((i) => dominantColors(i.dataUrl!).catch(() => [])))).flat()
    if (seeds.length) {
      palette = paletteFromSeeds(seeds)
      paletteSource = 'assets'
    }
  }

  const description = state.description.trim()
  return {
    brandName: account.company,
    tagline: 'Science-led care for your next chapter',
    description:
      description || 'Give women over 45 the unhurried, personalised care they were promised.',
    personality: template ? template.style : 'Trusted & professional',
    tone: template?.tone ?? 'Calm & direct',
    palette,
    headingFont: template?.headingFont ?? fonts.fraunces.name,
    bodyFont: template?.bodyFont ?? fonts.noto.name,
    logoDataUrl: logo?.dataUrl ?? null,
    artImages: images.filter((i) => i !== logo).map((i) => i.dataUrl!).slice(0, 3),
    appearance: template?.dark ? 'dark' : 'light',
    paletteSource,
  }
}

export const sourceLabel = (b: BrandBoard) =>
  b.paletteSource === 'template' ? boardCopy.sourceTemplate : boardCopy.sourceSupplied

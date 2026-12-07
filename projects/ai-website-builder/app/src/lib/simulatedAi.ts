// A scripted stand-in for the AI. It makes real decisions from the user's
// inputs (palette from the logo's pixels, fonts from the chosen tone, a
// tagline from the description), so the prototype reacts to what people
// enter. No network calls and no API keys.

import { fontPairs, templateById } from '../content/catalog'
import type { BrandBoard, BrandInputs } from '../types'
import { hexToRgb, hslToHex, rgbToHex, rgbToHsl } from './color'

export const MAX_LOGO_BYTES = 2 * 1024 * 1024
export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml']

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Turns any set of seed colors into a 4-color palette:
 * [primary (dark, for text and headers), tint, accent, background].
 */
export function paletteFromSeeds(seeds: string[]): string[] {
  const hsl = seeds.map((s) => rgbToHsl(...hexToRgb(s)))
  const bySaturation = [...hsl].sort((a, b) => b[1] - a[1])
  const byLightness = [...hsl].sort((a, b) => a[2] - b[2])
  const accent = bySaturation[0]
  const darkest = byLightness[0]

  const primary = hslToHex(darkest[0], Math.min(darkest[1], 0.6), Math.min(darkest[2], 0.22))
  const accentHex = hslToHex(accent[0], Math.max(accent[1], 0.45), clamp(accent[2], 0.42, 0.6))
  const tint = hslToHex(accent[0], Math.min(accent[1], 0.5), 0.9)
  const background = hslToHex(accent[0], 0.3, 0.98)
  return [primary, tint, accentHex, background]
}

/** Reads the most common non-neutral colors from an image. */
export async function paletteFromImage(dataUrl: string): Promise<string[]> {
  const img = await loadImage(dataUrl)
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not available')
  ctx.drawImage(img, 0, 0, size, size)
  const { data } = ctx.getImageData(0, 0, size, size)

  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>()
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]]
    if (a < 128) continue
    const [, s, l] = rgbToHsl(r, g, b)
    if (l > 0.94 || l < 0.04 || (s < 0.08 && l > 0.85)) continue
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 }
    bucket.count++
    bucket.r += r
    bucket.g += g
    bucket.b += b
    buckets.set(key, bucket)
  }
  const top = [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map((c) => rgbToHex(c.r / c.count, c.g / c.count, c.b / c.count))
  if (top.length === 0) throw new Error('No usable colors')
  return paletteFromSeeds(top)
}

const keywordHues: [RegExp, number][] = [
  [/bak|cafe|coffee|food|restaurant|kitchen|pastr|bread/i, 28],
  [/garden|plant|eco|green|farm|organic|yoga|wellness/i, 140],
  [/tech|software|app|data|ai|cloud|startup/i, 222],
  [/ocean|sea|surf|travel|swim/i, 195],
  [/beauty|salon|flower|wedding|fashion/i, 340],
  [/law|finance|account|consult|insurance/i, 215],
  [/art|design|studio|photo|creative/i, 12],
  [/fitness|gym|sport|run|event/i, 8],
]

export function paletteFromDescription(description: string): string[] {
  const match = keywordHues.find(([re]) => re.test(description))
  const hue = match ? match[1] : hash(description) % 360
  return paletteFromSeeds([hslToHex(hue, 0.55, 0.5), hslToHex(hue, 0.4, 0.2)])
}

const toneToFonts: Record<string, string> = {
  Friendly: 'friendly',
  Playful: 'friendly',
  Warm: 'friendly',
  'Down to earth': 'friendly',
  Professional: 'editorial',
  Expert: 'classic',
  Calm: 'classic',
  Confident: 'modern',
}

export function pickFontPair(inputs: BrandInputs): string {
  const template = templateById(inputs.templateId)
  if (template && inputs.toneWords.length === 0) return template.fontPairId
  const first = inputs.toneWords[0]
  return (first && toneToFonts[first]) || template?.fontPairId || fontPairs[0].id
}

export function writeTagline(inputs: BrandInputs): string {
  const desc = inputs.description.trim().replace(/\.$/, '')
  // Prefer the description itself when it is short and specific.
  const firstSentence = desc.split(/(?<=[.!?])\s/)[0]
  const cleaned = firstSentence.replace(/^(we are|we're|i am|i'm|a|an)\s+/i, '')
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
  if (capitalized.length > 0 && capitalized.length <= 90) return capitalized
  return `${inputs.businessName}, made with care.`
}

export interface PaletteResult {
  palette: string[]
  source: BrandBoard['paletteSource']
}

export async function choosePalette(inputs: BrandInputs): Promise<PaletteResult> {
  if (inputs.colors.length > 0) return { palette: paletteFromSeeds(inputs.colors), source: 'colors' }
  if (inputs.logoDataUrl) {
    try {
      return { palette: await paletteFromImage(inputs.logoDataUrl), source: 'logo' }
    } catch {
      // Fall through: a logo we can't read shouldn't block the user.
    }
  }
  const template = templateById(inputs.templateId)
  if (template) return { palette: template.palette, source: 'template' }
  return { palette: paletteFromDescription(inputs.description), source: 'description' }
}

/**
 * Pretends to check a reference link. Real fetching would need a server,
 * so the prototype treats well-formed links as reachable unless the demo
 * control says to fail.
 */
export async function checkInspirationLink(url: string, forceFail: boolean): Promise<boolean> {
  await wait(700)
  return !forceFail && /^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url)
}

/** Simulated section rewrite: cycles through alternatives. */
export function rewriteHeadline(name: string, current: string, tone: string[]): string {
  const voice = (tone[0] ?? 'Friendly').toLowerCase()
  const options = [
    `Welcome to ${name}`,
    `${name}: ${voice} by design`,
    `Meet ${name}`,
    `Discover what ${name} can do for you`,
  ]
  const next = options[(options.indexOf(current) + 1) % options.length]
  return next
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image failed to load'))
    img.src = src
  })
}

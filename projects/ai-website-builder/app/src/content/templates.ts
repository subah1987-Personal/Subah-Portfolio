import type { Palette, Template, TemplateId } from '../types'

export const fonts = {
  fraunces: { name: 'Fraunces', stack: "'Fraunces Variable', Georgia, serif" },
  noto: { name: 'Noto Sans', stack: "'Noto Sans Variable', system-ui, sans-serif" },
  dmSans: { name: 'DM Sans', stack: "'DM Sans Variable', system-ui, sans-serif" },
  spaceMono: { name: 'Space Mono', stack: "'Space Mono', ui-monospace, monospace" },
  baloo: { name: 'Baloo 2', stack: "'Baloo 2 Variable', system-ui, sans-serif" },
  spaceGrotesk: { name: 'Space Grotesk', stack: "'Space Grotesk Variable', system-ui, sans-serif" },
} as const

export type FontKey = keyof typeof fonts

export const fontByName = (name: string) =>
  Object.values(fonts).find((f) => f.name === name)?.stack ?? fonts.dmSans.stack

export const templates: Template[] = [
  {
    id: 'clinical-calm',
    name: 'Clinical calm',
    style: 'Clinical',
    headingFont: fonts.fraunces.name,
    bodyFont: fonts.noto.name,
    palette: ['#fbf8f4', '#ece6df', '#d9c2a5', '#8d7358', '#2b2622'],
    tone: 'Calm & direct',
    paletteName: 'Warm neutrals',
  },
  {
    id: 'saturated-tech',
    name: 'Saturated tech',
    style: 'Technical',
    headingFont: fonts.spaceMono.name,
    bodyFont: fonts.spaceMono.name,
    palette: ['#f3f6f5', '#1d2622', '#5fe0b0', '#5b7cfa', '#0e1311'],
    dark: true,
    tone: 'Precise & bold',
    paletteName: 'Neon on charcoal',
  },
  {
    id: 'soft-pop',
    name: 'Soft pop',
    style: 'Playful',
    headingFont: fonts.baloo.name,
    bodyFont: fonts.dmSans.name,
    palette: ['#fff4f7', '#fbdbe5', '#e0457b', '#f2a23c', '#2b1219'],
    tone: 'Upbeat & friendly',
    paletteName: 'Candy brights',
  },
  {
    id: 'brutalist-grid',
    name: 'Brutalist grid',
    style: 'Friendly',
    headingFont: fonts.spaceGrotesk.name,
    bodyFont: fonts.spaceGrotesk.name,
    palette: ['#ffffff', '#e4e4e4', '#ff4a36', '#8f8f8f', '#0b0b0b'],
    tone: 'Direct & confident',
    paletteName: 'High contrast',
  },
  {
    id: 'pastel-utility',
    name: 'Pastel utility',
    style: 'Friendly',
    headingFont: fonts.spaceGrotesk.name,
    bodyFont: fonts.dmSans.name,
    palette: ['#f6f3ff', '#e6defd', '#6a4cf6', '#62d9a8', '#231f4a'],
    tone: 'Clear & helpful',
    paletteName: 'Soft pastels',
  },
]

export const templateById = (id: TemplateId | null) => templates.find((t) => t.id === id)

/** The warm neutrals from the brand board in the Figma file. */
export const defaultPalette: Palette = ['#f8f5f1', '#cdc7c1', '#e2c6a8', '#b48a60', '#5a4028']

export const headingFontOptions = [fonts.fraunces, fonts.spaceGrotesk, fonts.baloo, fonts.spaceMono, fonts.dmSans]
export const bodyFontOptions = [fonts.noto, fonts.dmSans, fonts.spaceGrotesk, fonts.spaceMono]

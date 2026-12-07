export type Screen =
  | 'home'
  | 'empty-catalog'
  | 'vibe'
  | 'direction'
  | 'brand-gen'
  | 'board'
  | 'site-gen'
  | 'site-interrupted'
  | 'dashboard'

export type BuildPath = 'template' | 'brand'

export type TemplateId = 'clinical-calm' | 'saturated-tech' | 'soft-pop' | 'brutalist-grid' | 'pastel-utility'

/** Five colors, light to dark for light themes: background, surface, accent, accent 2, ink. */
export type Palette = [string, string, string, string, string]

export interface Template {
  id: TemplateId
  name: string
  style: string
  headingFont: string
  bodyFont: string
  palette: Palette
  dark?: boolean
  tone: string
  paletteName: string
}

export type UploadStatus = 'uploading' | 'uploaded' | 'failed'

export interface BrandAsset {
  id: string
  name: string
  size: number
  dataUrl: string | null
  isLogo: boolean
  status: UploadStatus
}

export interface Reference {
  id: string
  kind: 'file' | 'link'
  name: string
  size: number
  dataUrl: string | null
  status: UploadStatus | 'saved' | 'unavailable'
  progress: number
}

export interface BrandBoard {
  brandName: string
  tagline: string
  description: string
  personality: string
  tone: string
  palette: Palette
  headingFont: string
  bodyFont: string
  logoDataUrl: string | null
  artImages: string[]
  appearance: 'light' | 'dark'
  paletteSource: 'assets' | 'template' | 'default'
}

export interface AppState {
  screen: Screen
  path: BuildPath | null
  templateId: TemplateId | null
  assets: BrandAsset[]
  references: Reference[]
  description: string
  board: BrandBoard | null
  siteStage: number
  catalogCount: number
  siteBuilt: boolean
  resume: Screen | null
}

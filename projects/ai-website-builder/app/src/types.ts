export type StartPath = 'template' | 'brand'

export type StepId = 'start' | 'inputs' | 'generating' | 'board' | 'site'

export type TemplateId = 'studio' | 'fresh' | 'bold'

export interface Template {
  id: TemplateId
  name: string
  bestFor: string
  palette: string[]
  fontPairId: string
}

export interface FontPair {
  id: string
  name: string
  heading: string
  body: string
  mood: string
}

export interface BrandInputs {
  businessName: string
  description: string
  templateId: TemplateId | null
  logoDataUrl: string | null
  logoFileName: string | null
  colors: string[]
  inspirationUrl: string
  toneWords: string[]
}

export interface BrandBoard {
  palette: string[]
  fontPairId: string
  toneWords: string[]
  tagline: string
  logoDataUrl: string | null
  paletteSource: 'logo' | 'colors' | 'template' | 'description'
}

export type GenerationStageId = 'reading' | 'palette' | 'type' | 'board'

export interface GenerationState {
  completed: GenerationStageId[]
  interrupted: boolean
}

export interface SiteContent {
  headline: string
  about: string
}

export interface AppState {
  step: StepId
  path: StartPath | null
  inputs: BrandInputs
  generation: GenerationState
  board: BrandBoard | null
  site: SiteContent | null
}

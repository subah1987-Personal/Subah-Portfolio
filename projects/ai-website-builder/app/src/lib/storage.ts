import type { AppState } from '../types'

const KEY = 'ai-website-builder:v2'

export const initialState: AppState = {
  screen: 'home',
  path: null,
  templateId: null,
  assets: [],
  references: [],
  description: '',
  board: null,
  siteStage: 0,
  catalogCount: 24,
  siteBuilt: false,
  resume: null,
}

export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...initialState, ...(JSON.parse(raw) as AppState) } : null
  } catch {
    return null
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full (large images) or blocked: the prototype still works, it just won't resume.
    try {
      const slim = {
        ...state,
        assets: state.assets.map((a) => ({ ...a, dataUrl: null })),
        references: state.references.map((r) => ({ ...r, dataUrl: null })),
      }
      localStorage.setItem(KEY, JSON.stringify(slim))
    } catch {
      // ignore
    }
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

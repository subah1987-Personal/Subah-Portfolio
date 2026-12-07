import type { AppState } from '../types'

const KEY = 'ai-website-builder:v1'

export const initialState: AppState = {
  step: 'start',
  path: null,
  inputs: {
    businessName: '',
    description: '',
    templateId: null,
    logoDataUrl: null,
    logoFileName: null,
    colors: [],
    inspirationUrl: '',
    toneWords: [],
  },
  generation: { completed: [], interrupted: false },
  board: null,
  site: null,
}

export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AppState
    return parsed.step ? parsed : null
  } catch {
    return null
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked: the prototype still works, it just won't resume.
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

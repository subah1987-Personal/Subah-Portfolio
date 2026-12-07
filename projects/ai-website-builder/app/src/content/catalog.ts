import type { FontPair, Template } from '../types'

export const templates: Template[] = [
  {
    id: 'studio',
    name: 'Studio',
    bestFor: 'Portfolios, consultants, creative services',
    palette: ['#1f2a44', '#e9e4da', '#c8553d', '#f7f5f0'],
    fontPairId: 'editorial',
  },
  {
    id: 'fresh',
    name: 'Fresh',
    bestFor: 'Cafes, shops, local businesses',
    palette: ['#2f5d50', '#f4e9d8', '#e0a458', '#fffdf8'],
    fontPairId: 'friendly',
  },
  {
    id: 'bold',
    name: 'Bold',
    bestFor: 'Startups, events, fitness',
    palette: ['#14121f', '#ff5a36', '#ffd23f', '#ffffff'],
    fontPairId: 'modern',
  },
]

export const fontPairs: FontPair[] = [
  {
    id: 'editorial',
    name: 'Editorial',
    heading: "Georgia, 'Times New Roman', serif",
    body: "'Helvetica Neue', Arial, sans-serif",
    mood: 'considered',
  },
  {
    id: 'friendly',
    name: 'Friendly',
    heading: "'Trebuchet MS', 'Segoe UI', sans-serif",
    body: "Verdana, 'Segoe UI', sans-serif",
    mood: 'approachable',
  },
  {
    id: 'modern',
    name: 'Modern',
    heading: "'Arial Black', 'Helvetica Neue', sans-serif",
    body: "'Helvetica Neue', Arial, sans-serif",
    mood: 'confident',
  },
  {
    id: 'classic',
    name: 'Classic',
    heading: "'Palatino Linotype', Palatino, 'Book Antiqua', serif",
    body: "Georgia, 'Times New Roman', serif",
    mood: 'timeless',
  },
]

export const fontPairById = (id: string): FontPair =>
  fontPairs.find((f) => f.id === id) ?? fontPairs[0]

export const templateById = (id: string | null): Template | undefined =>
  templates.find((t) => t.id === id)

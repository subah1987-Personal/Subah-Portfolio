import { ShoppingCart, TicketCheck } from 'lucide-react'
import { fontByName } from '../content/templates'
import type { Palette } from '../types'
import { ProductArt } from './Art'

interface Props {
  brandName: string
  tagline?: string
  status: string
  detail: string
  footnote?: string
  progress: number
  palette: Palette
  headingFont: string
  images: string[]
  highlight?: number
}

/**
 * The generation animation from Figma: brand ingredients (colors, type,
 * imagery) orbit the brand name while status text explains each stage.
 */
export function Orbit(p: Props) {
  const heading = fontByName(p.headingFont)
  const tiles = [
    { x: 34, y: 2, kind: 'color', value: p.palette[4] },
    { x: 18, y: 15, kind: 'image', value: p.images[0] },
    { x: 69, y: 18, kind: 'icon', value: 'ticket' },
    { x: 89, y: 37, kind: 'color', value: p.palette[3] },
    { x: 0, y: 49, kind: 'icon', value: 'cart' },
    { x: 15, y: 63, kind: 'color', value: p.palette[0] },
    { x: 72, y: 69, kind: 'color', value: p.palette[1] },
    { x: 82, y: 74, kind: 'image', value: p.images[1] ?? p.images[0] },
    { x: 18, y: 85, kind: 'color', value: p.palette[2] },
  ]
  return (
    <div className="orbit" aria-hidden={false}>
      <div className="orbit__rings" aria-hidden="true">
        <span className="orbit__ring orbit__ring--1" />
        <span className="orbit__ring orbit__ring--2" />
        <span className="orbit__ring orbit__ring--3" />
        <div className="orbit__spin">
          {tiles.map((t, i) => (
            <span
              key={i}
              className={`orbit__tile orbit__tile--${t.kind}${p.highlight === i ? ' is-highlight' : ''}`}
              style={{ left: `${t.x}%`, top: `${t.y}%`, background: t.kind === 'color' ? t.value : undefined }}
            >
              {t.kind === 'image' &&
                (t.value ? <img src={t.value} alt="" /> : <ProductArt tint={p.palette[3]} bg={p.palette[2]} />)}
              {t.kind === 'icon' && (t.value === 'cart' ? <ShoppingCart size={16} /> : <TicketCheck size={16} />)}
            </span>
          ))}
          <span className="orbit__glyph" style={{ left: '66%', top: '3%', fontFamily: heading }}>
            Aa
          </span>
          <span className="orbit__glyph" style={{ left: '30%', top: '72%', fontFamily: heading }}>
            Cc
          </span>
          <span className="orbit__glyph" style={{ left: '56%', top: '86%', fontFamily: heading }}>
            Bb
          </span>
        </div>
      </div>
      <div className="orbit__center" role="status" aria-live="polite">
        <p className="orbit__brand">{p.brandName}</p>
        {p.tagline && <p className="orbit__tagline">{p.tagline}</p>}
        <p className="orbit__status">{p.status}</p>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(p.progress * 100)}
          aria-label="Progress"
        >
          <span style={{ width: `${Math.max(4, p.progress * 100)}%` }} />
        </div>
        <p className="orbit__detail">{p.detail}</p>
        {p.footnote && <p className="orbit__footnote">{p.footnote}</p>}
      </div>
    </div>
  )
}

import type { CSSProperties } from 'react'
import { ShoppingCart } from 'lucide-react'
import { site } from '../content/copy'
import { fontByName } from '../content/templates'
import { readableOn } from '../lib/color'
import type { BrandBoard } from '../types'
import { PortraitArt } from './Art'

interface Props {
  board: BrandBoard
  variant?: 'full' | 'small'
  className?: string
}

/** The generated homepage, themed entirely from the brand board. */
export function SitePreview({ board, variant = 'full', className }: Props) {
  const [bg, surface, tint, accent, ink] = board.palette
  const dark = board.appearance === 'dark'
  const page = dark ? ink : bg
  const text = dark ? bg : ink
  const vars = {
    '--sp-bg': page,
    '--sp-surface': dark ? mix(ink) : surface,
    '--sp-tint': tint,
    '--sp-accent': accent,
    '--sp-on-accent': readableOn(accent),
    '--sp-text': text,
    '--sp-heading': fontByName(board.headingFont),
    '--sp-body': fontByName(board.bodyFont),
  } as CSSProperties
  const image = board.artImages[0]

  return (
    <div className={`site-preview site-preview--${variant} ${className ?? ''}`} style={vars}>
      <div className="sp__nav">
        {board.logoDataUrl ? (
          <img className="sp__logo" src={board.logoDataUrl} alt={`${board.brandName} logo`} />
        ) : (
          <strong className="sp__wordmark">{board.brandName.replace(/ Inc\.?$/, '')}</strong>
        )}
        <span className="sp__links">
          {site.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </span>
        <span className="sp__cta">{site.cta}</span>
        <ShoppingCart size={12} aria-hidden="true" />
      </div>
      <div className="sp__hero">
        <div className="sp__copy">
          <p className="sp__eyebrow">{board.tagline}</p>
          <h3 className="sp__headline">
            {site.headline[0]} <em>{site.headline[1]}</em> {site.headline[2]}
          </h3>
          <p className="sp__body">{board.description}</p>
          <div className="sp__buttons">
            <span className="sp__primary">{site.primary}</span>
            <span className="sp__secondary">{site.secondary}</span>
          </div>
          <p className="sp__trust">
            {site.trust.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
        </div>
        <div className="sp__image">
          {image ? <img src={image} alt="" /> : <PortraitArt tint={tint} />}
        </div>
      </div>
    </div>
  )
}

function mix(hex: string) {
  // Slightly lighter surface for dark mode.
  const n = parseInt(hex.slice(1), 16)
  const lift = (v: number) => Math.min(255, v + 18)
  const r = lift((n >> 16) & 255)
  const g = lift((n >> 8) & 255)
  const b = lift(n & 255)
  return `rgb(${r} ${g} ${b})`
}

import type { CSSProperties, FocusEvent, ReactNode } from 'react'
import { fontPairById } from '../content/catalog'
import { readableOn } from '../lib/color'
import type { BrandBoard, SiteContent } from '../types'

interface Props {
  name: string
  board: BrandBoard
  content: SiteContent
  editable?: boolean
  onEdit?: (patch: Partial<SiteContent>) => void
  sectionTools?: (section: keyof SiteContent) => ReactNode
  compact?: boolean
}

const YEAR = new Date().getFullYear()

/** The generated website, themed entirely from the brand board. */
export function SitePage({ name, board, content, editable, onEdit, sectionTools, compact }: Props) {
  const [primary, tint, accent, background] = board.palette
  const fonts = fontPairById(board.fontPairId)
  const vars = {
    '--site-primary': primary,
    '--site-tint': tint,
    '--site-accent': accent,
    '--site-bg': background,
    '--site-on-primary': readableOn(primary),
    '--site-on-accent': readableOn(accent),
    '--site-heading': fonts.heading,
    '--site-body': fonts.body,
  } as CSSProperties

  const editProps = (key: keyof SiteContent) =>
    editable
      ? {
          contentEditable: true,
          suppressContentEditableWarning: true,
          spellCheck: true,
          'aria-label': `Edit ${key}`,
          onBlur: (e: FocusEvent<HTMLElement>) => onEdit?.({ [key]: e.currentTarget.innerText.trim() }),
        }
      : {}

  return (
    <div className={`site${compact ? ' site--compact' : ''}`} style={vars}>
      <header className="site__header">
        {board.logoDataUrl ? (
          <img className="site__logo" src={board.logoDataUrl} alt={`${name} logo`} />
        ) : (
          <span className="site__wordmark">{name}</span>
        )}
        <nav className="site__nav" aria-label="Site preview navigation">
          <span>About</span>
          <span>Services</span>
          <span>Contact</span>
        </nav>
      </header>

      <section className="site__hero">
        {sectionTools?.('headline')}
        <h2 key={content.headline} {...editProps('headline')}>
          {content.headline}
        </h2>
        <p className="site__tagline">{board.tagline}</p>
        <span className="site__cta">Get in touch</span>
      </section>

      {!compact && (
        <>
          <section className="site__about">
            {sectionTools?.('about')}
            <h3>About {name}</h3>
            <p key={content.about} {...editProps('about')}>
              {content.about}
            </p>
          </section>
          <section className="site__cards">
            {['What we offer', 'How it works', 'Why choose us'].map((t) => (
              <div key={t} className="site__card">
                <h4>{t}</h4>
                <p>Add a short description here. I'll draft it in a {board.toneWords[0]?.toLowerCase()} voice.</p>
              </div>
            ))}
          </section>
          <footer className="site__footer">
            © {YEAR} {name}
          </footer>
        </>
      )}
    </div>
  )
}

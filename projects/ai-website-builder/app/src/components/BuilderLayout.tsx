import type { ReactNode } from 'react'
import { LogOut, Sparkles } from 'lucide-react'
import { builder } from '../content/copy'

interface Props {
  title?: string | null
  onLeave?: () => void
  onAskAgent?: () => void
  panel?: ReactNode
  step?: number | null
  footerLeft?: ReactNode
  footerRight?: ReactNode
  children: ReactNode
  wide?: boolean
}

/** Full-screen builder: the wizard on the left, the assistant on the right. */
export function BuilderLayout({ title = builder.title, onLeave, onAskAgent, panel, step, footerLeft, footerRight, children, wide }: Props) {
  return (
    <div className={`builder${panel ? ' builder--with-panel' : ''}`}>
      <section className={`builder__main${wide ? ' builder__main--wide' : ''}`}>
        <header className="builder__header">
          {title ? <h2 className="builder__title">{title}</h2> : <span />}
          <div className="builder__header-actions">
            {onAskAgent && (
              <button type="button" className="ask-agent" onClick={onAskAgent}>
                <Sparkles size={14} /> {builder.askAgent}
              </button>
            )}
            {onLeave && (
              <button type="button" className="text-button" onClick={onLeave}>
                <LogOut size={16} style={{ transform: 'scaleX(-1)' }} /> {builder.leave}
              </button>
            )}
          </div>
        </header>
        <div className="builder__body">{children}</div>
        {(footerLeft || footerRight || step != null) && (
          <footer className="builder__footer">
            <div className="builder__footer-left">{footerLeft}</div>
            {step != null ? <StepBars step={step} /> : <span />}
            <div className="builder__footer-right">{footerRight}</div>
          </footer>
        )}
      </section>
      {panel}
    </div>
  )
}

export function StepBars({ step, total = 3 }: { step: number; total?: number }) {
  return (
    <div className="step-bars" role="img" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < step ? 'is-done' : undefined} />
      ))}
    </div>
  )
}

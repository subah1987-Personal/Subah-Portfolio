import { useState } from 'react'
import { Assistant } from '../components/Assistant'
import { SitePage } from '../components/SitePage'
import { site as copy } from '../content/messages'
import { rewriteHeadline, wait } from '../lib/simulatedAi'
import type { BrandBoard, SiteContent } from '../types'

interface Props {
  name: string
  description: string
  board: BrandBoard
  content: SiteContent
  onChange: (patch: Partial<SiteContent>) => void
  onBack: () => void
  onStartOver: () => void
}

export function SiteEditor({ name, description, board, content, onChange, onBack, onStartOver }: Props) {
  const [busy, setBusy] = useState<keyof SiteContent | null>(null)
  const [confirming, setConfirming] = useState(false)

  async function rewrite(section: keyof SiteContent) {
    setBusy(section)
    await wait(900)
    if (section === 'headline') {
      onChange({ headline: rewriteHeadline(name, content.headline, board.toneWords) })
    } else {
      const voice = board.toneWords.map((w) => w.toLowerCase()).join(' and ')
      const alternatives = [
        description,
        `At ${name}, we keep things ${voice}. ${description}`,
        `${description} Get in touch to find out more.`,
      ]
      const next = alternatives[(alternatives.indexOf(content.about) + 1) % alternatives.length]
      onChange({ about: next })
    }
    setBusy(null)
  }

  return (
    <section className="step step--wide" aria-labelledby="site-title">
      <h1 tabIndex={-1} id="site-title">{copy.title}</h1>
      <Assistant>{copy.assistant}</Assistant>

      <SitePage
        name={name}
        board={board}
        content={content}
        editable
        onEdit={onChange}
        sectionTools={(section) => (
          <button
            type="button"
            className="section-tool"
            onClick={() => rewrite(section)}
            disabled={busy !== null}
            aria-live="polite"
          >
            ✦ {busy === section ? copy.rewriting : copy.rewrite}
          </button>
        )}
      />

      {confirming ? (
        <Assistant
          tone="warning"
          action={
            <div className="actions actions--inline">
              <button type="button" className="button" onClick={onStartOver}>
                Yes, start over
              </button>
              <button type="button" className="button button--ghost" onClick={() => setConfirming(false)}>
                Keep my site
              </button>
            </div>
          }
        >
          {copy.confirmStartOver}
        </Assistant>
      ) : (
        <div className="actions">
          <button type="button" className="button button--ghost" onClick={onBack}>
            {copy.backToBoard}
          </button>
          <button type="button" className="button button--ghost" onClick={() => setConfirming(true)}>
            {copy.startOver}
          </button>
        </div>
      )}
    </section>
  )
}

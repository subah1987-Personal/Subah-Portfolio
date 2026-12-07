import { Assistant } from '../components/Assistant'
import { SitePage } from '../components/SitePage'
import { fontPairs } from '../content/catalog'
import { board as copy, recovery, toneOptions } from '../content/messages'
import { contrastRatio } from '../lib/color'
import type { BrandBoard, StartPath } from '../types'

interface Props {
  name: string
  path: StartPath
  board: BrandBoard
  onChange: (patch: Partial<BrandBoard>) => void
  onBack: () => void
  onContinue: () => void
}

const swatchNames = ['Main', 'Tint', 'Accent', 'Background']

export function BrandBoardReview({ name, path, board, onChange, onBack, onContinue }: Props) {
  const lowContrast = contrastRatio(board.palette[0], board.palette[3]) < 4.5

  function setColor(i: number, value: string) {
    const palette = [...board.palette]
    palette[i] = value
    onChange({ palette })
  }

  function toggleTone(word: string) {
    const has = board.toneWords.includes(word)
    if (has && board.toneWords.length === 1) return
    if (!has && board.toneWords.length >= 3) return
    onChange({ toneWords: has ? board.toneWords.filter((w) => w !== word) : [...board.toneWords, word] })
  }

  return (
    <section className="step step--wide" aria-labelledby="board-title">
      <h1 tabIndex={-1} id="board-title">{copy.title}</h1>
      <Assistant>{copy.assistant}</Assistant>
      {path === 'brand' && !board.logoDataUrl && <Assistant tone="warning">{recovery.missingLogo}</Assistant>}

      <div className="board">
        <div className="board__controls">
          <div className="board__section">
            <h2>{copy.palette.title}</h2>
            <p className="field__help">{copy.palette.help}</p>
            <div className="swatches">
              {board.palette.map((c, i) => (
                <label key={i} className="swatch">
                  <input type="color" value={c} onChange={(e) => setColor(i, e.target.value)} />
                  <span className="swatch__color" style={{ background: c }} aria-hidden="true" />
                  <span className="swatch__name">{swatchNames[i]}</span>
                  <span className="swatch__hex">{c}</span>
                </label>
              ))}
            </div>
            {lowContrast && (
              <Assistant tone="warning">
                Text in your main color is hard to read on this background. Try a darker main color or a lighter
                background.
              </Assistant>
            )}
          </div>

          <div className="board__section">
            <h2>{copy.type.title}</h2>
            <p className="field__help">{copy.type.help}</p>
            <div className="font-list" role="radiogroup" aria-label="Font pairings">
              {fontPairs.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={board.fontPairId === f.id}
                  className={`font-option${board.fontPairId === f.id ? ' is-selected' : ''}`}
                  onClick={() => onChange({ fontPairId: f.id })}
                >
                  <span style={{ fontFamily: f.heading }} className="font-option__heading">
                    {f.name}
                  </span>
                  <span style={{ fontFamily: f.body }} className="font-option__body">
                    Feels {f.mood}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="board__section">
            <h2>{copy.tone.title}</h2>
            <p className="field__help">{copy.tone.help}</p>
            <div className="chip-row">
              {toneOptions.map((w) => (
                <button
                  key={w}
                  type="button"
                  aria-pressed={board.toneWords.includes(w)}
                  className={`chip${board.toneWords.includes(w) ? ' is-selected' : ''}`}
                  onClick={() => toggleTone(w)}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="board__section">
            <label htmlFor="tagline">
              <h2>{copy.tagline.title}</h2>
            </label>
            <p className="field__help">{copy.tagline.help}</p>
            <input id="tagline" value={board.tagline} onChange={(e) => onChange({ tagline: e.target.value })} />
          </div>
        </div>

        <div className="board__preview">
          <h2>{copy.preview}</h2>
          <SitePage
            compact
            name={name}
            board={board}
            content={{ headline: `Welcome to ${name}`, about: '' }}
          />
        </div>
      </div>

      <div className="actions">
        <button type="button" className="button button--ghost" onClick={onBack}>
          {copy.back}
        </button>
        <button type="button" className="button" onClick={onContinue}>
          {copy.continue}
        </button>
      </div>
    </section>
  )
}

import { useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, Mail, Moon, Pencil, ShieldPlus, ShoppingCart, Store, Sun, TicketCheck, Wallet, Plus, X } from 'lucide-react'
import { AssistantPanel } from '../components/AssistantPanel'
import { BuilderLayout, StepBars } from '../components/BuilderLayout'
import { ProductArt, PortraitArt } from '../components/Art'
import { SitePreview } from '../components/SitePreview'
import { board as copy, builder } from '../content/copy'
import { bodyFontOptions, fontByName, headingFontOptions } from '../content/templates'
import { contrastRatio, luminance } from '../lib/color'
import { readAsDataUrl, sourceLabel } from '../lib/brand'
import type { BrandBoard, Palette } from '../types'

type Editing = null | 'brand' | 'art' | 'colors' | 'type'

interface Props {
  board: BrandBoard
  onChange: (patch: Partial<BrandBoard>) => void
  onBack: () => void
  onBuild: () => void
  onLeave: () => void
}

export function BrandBoardScreen({ board, onChange, onBack, onBuild, onLeave }: Props) {
  const [editing, setEditing] = useState<Editing>(null)
  const [agent, setAgent] = useState(false)
  const artInput = useRef<HTMLInputElement>(null)
  const [bg, surface, tint, accent, ink] = board.palette
  const lowContrast = contrastRatio(bg, ink) < 4.5
  const tagBg = luminance(surface) > 0.4 ? surface : '#ece9e4'
  const toggle = (e: Editing) => setEditing(editing === e ? null : e)

  return (
    <BuilderLayout
      onLeave={onLeave}
      onAskAgent={() => setAgent(!agent)}
      panel={agent ? <AssistantPanel content={copy.assistant} onClose={() => setAgent(false)} /> : undefined}
      footerLeft={
        <button type="button" className="btn btn--small" onClick={onBack}>
          <ChevronLeft size={16} /> {builder.back}
        </button>
      }
      footerRight={
        <button type="button" className="btn btn--blue" onClick={onBuild}>
          {copy.build}
        </button>
      }
    >
      <div className="board">
        <h1 tabIndex={-1}>{copy.title}</h1>
        <p className="board__subtitle">{copy.subtitle}</p>

        <div className="board__card" style={{ fontFamily: fontByName(board.bodyFont) }}>
          <div className="board__top">
            <strong className="board__name">{board.brandName}</strong>
            <span className="muted board__preview-only">{copy.previewOnly}</span>
            <div className="segmented" role="radiogroup" aria-label="Preview appearance">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={board.appearance === m}
                  className={board.appearance === m ? 'is-on' : undefined}
                  onClick={() => onChange({ appearance: m })}
                >
                  {m === 'light' ? <Sun size={13} /> : <Moon size={13} />} {m === 'light' ? copy.light : copy.dark}
                </button>
              ))}
            </div>
          </div>

          <div className="board__grid">
            <div className="board__left">
              <Section label={copy.brand} action={copy.editBrand} open={editing === 'brand'} onEdit={() => toggle('brand')}>
                <div className="brand-row">
                  <div className="tile tile--logo">
                    <span className="source">{board.logoDataUrl ? copy.sourceSupplied : copy.sourceTemplate}</span>
                    {board.logoDataUrl ? (
                      <img src={board.logoDataUrl} alt={`${board.brandName} logo`} />
                    ) : (
                      <span className="wordmark" style={{ fontFamily: fontByName(board.headingFont), color: ink }}>
                        {board.brandName.replace(/ Inc\.?$/, '').toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="tile tile--mark">
                    <span className="source">{copy.sourceImage}</span>
                    {board.logoDataUrl ? (
                      <img src={board.logoDataUrl} alt="" />
                    ) : (
                      <span className="monogram" style={{ background: accent, color: bg, fontFamily: fontByName(board.headingFont) }}>
                        {board.brandName.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="tile tile--story">
                    <p className="story__tagline" style={{ fontFamily: fontByName(board.headingFont) }}>
                      {board.tagline}
                    </p>
                    <p className="story__desc">{board.description}</p>
                    <dl>
                      <dt>{copy.personality}</dt>
                      <dd>
                        <span className="tag" style={{ background: tagBg }}>
                          {board.personality}
                        </span>
                      </dd>
                      <dt>{copy.tone}</dt>
                      <dd>
                        <span className="tag" style={{ background: tagBg }}>
                          {board.tone}
                        </span>
                      </dd>
                    </dl>
                  </div>
                </div>
                {editing === 'brand' && (
                  <div className="editor">
                    <Field label="Brand name" value={board.brandName} onChange={(v) => onChange({ brandName: v })} />
                    <Field label="Tagline" value={board.tagline} onChange={(v) => onChange({ tagline: v })} />
                    <Field label="Description" value={board.description} onChange={(v) => onChange({ description: v })} multiline />
                    <Field label={copy.personality} value={board.personality} onChange={(v) => onChange({ personality: v })} />
                    <Field label={copy.tone} value={board.tone} onChange={(v) => onChange({ tone: v })} />
                    <Done onClick={() => setEditing(null)} />
                  </div>
                )}
              </Section>

              <Section label={copy.colors} action={copy.editColors} open={editing === 'colors'} onEdit={() => toggle('colors')}>
                <div className="palette-strip">
                  {board.palette.map((c, i) => (
                    <span key={i} style={{ background: c }} title={c} />
                  ))}
                </div>
                {editing === 'colors' && (
                  <div className="editor editor--colors">
                    {board.palette.map((c, i) => (
                      <label key={i} className="color-field">
                        <input
                          type="color"
                          value={c}
                          onChange={(e) => {
                            const palette = [...board.palette] as Palette
                            palette[i] = e.target.value
                            onChange({ palette })
                          }}
                        />
                        <span>{['Background', 'Surface', 'Tint', 'Accent', 'Text'][i]}</span>
                        <code>{c}</code>
                      </label>
                    ))}
                    <Done onClick={() => setEditing(null)} />
                  </div>
                )}
                {lowContrast && (
                  <p className="notice notice--warn">
                    Text in your darkest color is hard to read on the background. Try a darker text color or a lighter
                    background.
                  </p>
                )}
                <p className="muted small">{sourceLabel(board)}</p>
              </Section>

              <Section label={copy.typography} action={copy.editTypography} open={editing === 'type'} onEdit={() => toggle('type')}>
                <div className="type-sample">
                  <p className="type-sample__heading" style={{ fontFamily: fontByName(board.headingFont), color: ink }}>
                    {copy.sample}
                  </p>
                  <p className="type-sample__sub" style={{ color: accent }}>
                    {copy.sampleSub}
                  </p>
                  <dl>
                    <dt>{copy.headings}</dt>
                    <dd>
                      <span className="tag" style={{ background: tagBg }}>
                        {board.headingFont}
                      </span>
                    </dd>
                    <dt>{copy.body}</dt>
                    <dd>
                      <span className="tag" style={{ background: tagBg }}>
                        {board.bodyFont}
                      </span>
                    </dd>
                  </dl>
                </div>
                {editing === 'type' && (
                  <div className="editor editor--inline">
                    <label>
                      {copy.headings}
                      <select value={board.headingFont} onChange={(e) => onChange({ headingFont: e.target.value })}>
                        {headingFontOptions.map((f) => (
                          <option key={f.name}>{f.name}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {copy.body}
                      <select value={board.bodyFont} onChange={(e) => onChange({ bodyFont: e.target.value })}>
                        {bodyFontOptions.map((f) => (
                          <option key={f.name}>{f.name}</option>
                        ))}
                      </select>
                    </label>
                    <Done onClick={() => setEditing(null)} />
                  </div>
                )}
              </Section>
            </div>

            <div className="board__right">
              <Section label={copy.artDirection} action={copy.editArt} open={editing === 'art'} onEdit={() => toggle('art')}>
                <div className="art">
                  <div className="art__pair">
                    <div className="art__img">
                      <span className="source">{board.artImages[0] ? copy.sourceSupplied : copy.sourceTemplate}</span>
                      {board.artImages[0] ? <img src={board.artImages[0]} alt="" /> : <ProductArt tint={accent} bg={tint} />}
                    </div>
                    <div className="art__img">
                      {board.artImages[1] ? <img src={board.artImages[1]} alt="" /> : <PortraitArt tint={tint} />}
                    </div>
                  </div>
                  <div className="art__img art__img--tall">
                    {board.artImages[2] ? <img src={board.artImages[2]} alt="" /> : <PortraitArt tint={accent} />}
                  </div>
                  <div className="art__icons" style={{ color: ink }}>
                    <Store size={16} />
                    <ShoppingCart size={16} />
                    <Mail size={16} />
                    <TicketCheck size={16} />
                    <Wallet size={16} />
                    <ShieldPlus size={16} />
                  </div>
                </div>
                {editing === 'art' && (
                  <div className="editor">
                    <ul className="art-edit">
                      {board.artImages.map((src, i) => (
                        <li key={i}>
                          <img src={src} alt="" />
                          <button
                            type="button"
                            className="icon-button icon-button--tiny"
                            aria-label="Remove image"
                            onClick={() => onChange({ artImages: board.artImages.filter((_, j) => j !== i) })}
                          >
                            <X size={12} />
                          </button>
                        </li>
                      ))}
                      {board.artImages.length < 3 && (
                        <li>
                          <button type="button" className="art-edit__add" onClick={() => artInput.current?.click()}>
                            <Plus size={16} /> Add image
                          </button>
                        </li>
                      )}
                    </ul>
                    <input
                      ref={artInput}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={async (e) => {
                        const f = e.target.files?.[0]
                        e.target.value = ''
                        if (f) onChange({ artImages: [...board.artImages, await readAsDataUrl(f)].slice(0, 3) })
                      }}
                    />
                    <Done onClick={() => setEditing(null)} />
                  </div>
                )}
              </Section>
            </div>
          </div>

          <div className="board__look">
            <p className="section-label">{copy.lookFeel}</p>
            <p className="muted small">{copy.lookFeelHelp}</p>
            <div className="look">
              <SitePreview board={board} variant="small" className="look__back" />
              <SitePreview board={board} className="look__front" />
            </div>
          </div>
        </div>
        <p className="board__footer muted">{copy.footer}</p>
        <StepBars step={3} />
      </div>
    </BuilderLayout>
  )
}

function Section(p: { label: string; action: string; open: boolean; onEdit: () => void; children: ReactNode }) {
  return (
    <section className="board-section">
      <div className="board-section__head">
        <h2 className="section-label">{p.label}</h2>
        <button type="button" className="edit-pill" aria-expanded={p.open} onClick={p.onEdit}>
          <Pencil size={12} /> {p.action}
        </button>
      </div>
      {p.children}
    </section>
  )
}

function Field(p: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean }) {
  return (
    <label className="field">
      <span>{p.label}</span>
      {p.multiline ? (
        <textarea rows={2} value={p.value} onChange={(e) => p.onChange(e.target.value)} />
      ) : (
        <input value={p.value} onChange={(e) => p.onChange(e.target.value)} />
      )}
    </label>
  )
}

function Done({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="btn btn--small btn--dark editor__done" onClick={onClick}>
      {copy.done}
    </button>
  )
}

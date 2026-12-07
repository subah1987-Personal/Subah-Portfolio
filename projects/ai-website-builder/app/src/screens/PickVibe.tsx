import type { CSSProperties } from 'react'
import { ChevronRight, CircleCheck, LogOut, Pencil, Plus, ChevronDown, X, ShoppingCart, TicketCheck } from 'lucide-react'
import { AssistantPanel } from '../components/AssistantPanel'
import { BuilderLayout } from '../components/BuilderLayout'
import { ProductArt, PortraitArt } from '../components/Art'
import { builder, vibe } from '../content/copy'
import { fontByName, templates } from '../content/templates'
import type { BuildPath, Template, TemplateId } from '../types'

interface Props {
  path: BuildPath | null
  templateId: TemplateId | null
  showTemplates: boolean
  onPath: (p: BuildPath) => void
  onTemplate: (id: TemplateId) => void
  onNext: () => void
  onLeave: () => void
}

export function PickVibe({ path, templateId, showTemplates, onPath, onTemplate, onNext, onLeave }: Props) {
  const canNext = path === 'brand' || (path === 'template' && (!showTemplates || templateId))
  return (
    <BuilderLayout
      onLeave={onLeave}
      step={1}
      panel={<AssistantPanel content={vibe.assistant} />}
      footerRight={
        <button type="button" className="btn btn--dark" onClick={onNext} disabled={!canNext}>
          {builder.next} <ChevronRight size={16} />
        </button>
      }
    >
      {showTemplates ? (
        <div className="vibe vibe--templates">
          <h1 tabIndex={-1}>{vibe.title}</h1>
          <div className="path-toggle" role="radiogroup" aria-label="How to build">
            <PathOption compact id="template" selected={path === 'template'} onSelect={onPath} />
            <PathOption compact id="brand" selected={path === 'brand'} onSelect={onPath} />
          </div>
          <div className="vibe__pick-head">
            <div>
              <h2>{vibe.pickTitle}</h2>
              <p>{vibe.pickSubtitle}</p>
            </div>
            <span className="pill">{vibe.template.count}</span>
          </div>
          <div className="template-grid" role="radiogroup" aria-label="Templates">
            {templates.map((t) => (
              <TemplateCard key={t.id} t={t} selected={templateId === t.id} onSelect={() => onTemplate(t.id)} />
            ))}
          </div>
        </div>
      ) : (
        <div className="vibe">
          <h1 tabIndex={-1}>{vibe.title}</h1>
          <div className="path-cards" role="radiogroup" aria-label="How to build">
            <PathOption id="template" selected={path === 'template'} onSelect={onPath} />
            <PathOption id="brand" selected={path === 'brand'} onSelect={onPath} />
          </div>
        </div>
      )}
    </BuilderLayout>
  )
}

function PathOption({
  id,
  selected,
  onSelect,
  compact,
}: {
  id: BuildPath
  selected: boolean
  onSelect: (p: BuildPath) => void
  compact?: boolean
}) {
  const c = id === 'template' ? vibe.template : vibe.brand
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={`path-card${compact ? ' path-card--compact' : ''}${selected ? ' is-selected' : ''}`}
      onClick={() => onSelect(id)}
    >
      {!compact && (
        <span className="path-card__tags">
          {id === 'template' ? (
            <>
              {selected ? <span className="pill pill--blue">{vibe.template.badge}</span> : <span />}
              <span className="pill">{vibe.template.count}</span>
            </>
          ) : (
            <>
              {selected ? <span className="pill pill--blue">{vibe.template.badge}</span> : <span className="pill">{vibe.brand.tags[0]}</span>}
              <span className="pill">{vibe.brand.tags[1]}</span>
            </>
          )}
        </span>
      )}
      <span className="path-card__label">{c.label}</span>
      <span className="path-card__body">{c.body}</span>
      {!compact &&
        (id === 'template' ? (
          <span className="path-card__visual path-card__visual--template" aria-hidden="true">
            <span className="path-card__gradient" />
            <span className="path-card__numbers">
              {['01', '02', '03', '04', '05'].map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ) : (
          <span className="path-card__visual path-card__visual--brand" aria-hidden="true">
            {[Plus, Pencil, ChevronDown, X, LogOut].map((Icon, i) => (
              <span key={i}>
                <Icon size={18} />
              </span>
            ))}
          </span>
        ))}
    </button>
  )
}

function TemplateCard({ t, selected, onSelect }: { t: Template; selected: boolean; onSelect: () => void }) {
  const [bg, surface, accent, accent2, ink] = t.palette
  const vars = {
    '--t-bg': t.dark ? ink : bg,
    '--t-surface': t.dark ? surface : '#ffffff',
    '--t-accent': accent,
    '--t-ink': t.dark ? bg : ink,
    '--t-line': t.dark ? '#2c3732' : surface,
    '--t-heading': fontByName(t.headingFont),
    '--t-border': t.id === 'brutalist-grid' ? '2px solid #0b0b0b' : '1px solid var(--t-line)',
  } as CSSProperties
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={`template-card${selected ? ' is-selected' : ''}${t.dark ? ' is-dark' : ''}`}
      onClick={onSelect}
    >
      <span className="template-card__mosaic" style={vars} aria-hidden="true">
        <span className="tm tm--type">
          <span className="tm__aa">Aa</span>
          <span className="tm__meta">
            <span className="tm__style" style={{ color: t.id === 'clinical-calm' ? undefined : accent }}>
              {t.style}
            </span>
            <span className="tm__font">{t.headingFont}</span>
          </span>
        </span>
        <span className="tm tm--photo">
          {t.id === 'clinical-calm' ? <ProductArt tint={accent2} bg={surface} /> : <PortraitArt tint={accent} />}
        </span>
        <span className="tm tm--icons">
          <ShoppingCart size={14} />
          <TicketCheck size={14} />
        </span>
        <span className="tm tm--button">
          <span>Start visit</span>
        </span>
        <span className="tm tm--palette">
          {[t.dark ? ink : '#ffffff', surface, accent, accent2, t.dark ? bg : ink].map((c, i) => (
            <span key={i} style={{ background: c }} />
          ))}
        </span>
        <span className="tm tm--product">
          <ProductArt tint={accent2} bg={t.dark ? '#1d2622' : surface} />
        </span>
        <span className="tm tm--card">
          <strong>Card title</strong>
          <span>Description lorem</span>
          <strong>$99</strong>
        </span>
      </span>
      {selected && <CircleCheck className="template-card__check" size={22} aria-hidden="true" />}
      <span className="template-card__foot">
        <span className="template-card__name">{t.name}</span>
        <span className="template-card__meta">
          {t.headingFont} · {t.paletteName} · {t.tone}
        </span>
      </span>
    </button>
  )
}

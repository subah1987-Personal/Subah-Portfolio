import { useRef, useState, type DragEvent, type FormEvent } from 'react'
import { Check, ChevronLeft, ChevronRight, CircleAlert, File, Hand, ImageIcon, Link2, RotateCw, X } from 'lucide-react'
import { AssistantPanel } from '../components/AssistantPanel'
import { BuilderLayout } from '../components/BuilderLayout'
import { builder, direction as copy, directionAssistant } from '../content/copy'
import { formatSize } from '../lib/brand'
import type { BrandAsset, Reference } from '../types'

interface Props {
  assets: BrandAsset[]
  references: Reference[]
  description: string
  onAddAssets: (files: File[]) => void
  onRemoveAsset: (id: string) => void
  onAddLink: (url: string) => void
  onAddReferenceFiles: (files: File[]) => void
  onRetryReference: (id: string) => void
  onRemoveReference: (id: string) => void
  onDescription: (v: string) => void
  onBack: () => void
  onNext: () => void
  onSkip: () => void
  onLeave: () => void
}

export function BrandDirection(p: Props) {
  const assetInput = useRef<HTMLInputElement>(null)
  const refInput = useRef<HTMLInputElement>(null)
  const [link, setLink] = useState('')
  const [dragging, setDragging] = useState(false)

  const uploadedAssets = p.assets.filter((a) => a.status === 'uploaded')
  const failedRef = p.references.find((r) => r.status === 'failed')
  const unavailable = p.references.find((r) => r.status === 'unavailable')
  const busy = p.references.some((r) => r.status === 'uploading') || p.assets.some((a) => a.status === 'uploading')
  const noLogo = uploadedAssets.length > 0 && !uploadedAssets.some((a) => a.isLogo)
  const full = p.references.length >= copy.inspiration.max

  const okCount = p.references.filter((r) => r.status === 'uploaded' || r.status === 'saved').length
  const assistant = failedRef
    ? { key: 'failed', content: directionAssistant.uploadFailed(okCount) }
    : unavailable
      ? { key: 'link', content: directionAssistant.linkUnavailable }
      : noLogo
        ? { key: 'nologo', content: directionAssistant.noLogo }
        : uploadedAssets.length || p.references.length
          ? { key: 'uploaded', content: directionAssistant.uploaded }
          : { key: 'default', content: directionAssistant.default }

  const counter = failedRef
    ? `${okCount} uploaded · 1 failed`
    : unavailable
      ? `${okCount} saved · 1 link unavailable`
      : p.references.length
        ? `${p.references.length} of ${copy.inspiration.max} references`
        : null

  function addLink(e: FormEvent) {
    e.preventDefault()
    if (!link.trim() || full) return
    p.onAddLink(link.trim())
    setLink('')
  }

  function drop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    const files = [...e.dataTransfer.files]
    if (files.length) p.onAddReferenceFiles(files)
  }

  return (
    <BuilderLayout
      onLeave={p.onLeave}
      step={2}
      panel={<AssistantPanel key={assistant.key} content={assistant.content} />}
      footerLeft={
        <button type="button" className="btn btn--small" onClick={p.onBack}>
          <ChevronLeft size={16} /> {builder.back}
        </button>
      }
      footerRight={
        <>
          <button type="button" className="btn btn--small" onClick={p.onSkip}>
            {copy.skip}
          </button>
          <button type="button" className="btn btn--dark" onClick={p.onNext} disabled={busy}>
            {builder.next} <ChevronRight size={16} />
          </button>
        </>
      }
    >
      <div className="direction">
        <h1 tabIndex={-1}>
          {copy.title} <span className="accent">{copy.titleAccent}</span>
        </h1>
        <p className="direction__subtitle">{copy.subtitle}</p>
        <p className="direction__note">{copy.note}</p>

        <section className="dsection" aria-labelledby="ds-assets">
          <h2 id="ds-assets" className="dsection__title">
            <span className="dsection__num">1</span>
            {copy.assets.title}
            <span className="pill pill--blue">{copy.assets.badge}</span>
          </h2>
          <div className="dsection__assets">
            <span className="dsection__file-icon" aria-hidden="true">
              <File size={18} />
            </span>
            <div className="dsection__assets-text">
              <p>{copy.assets.lead}</p>
              <p className="muted">{copy.assets.help}</p>
              {p.assets.length > 0 && (
                <ul className="asset-list">
                  {p.assets.map((a) => (
                    <li key={a.id}>
                      {a.status === 'uploading' ? (
                        <span className="mini-spinner" aria-hidden="true" />
                      ) : (
                        <Check size={13} className="ok" aria-hidden="true" />
                      )}
                      <span>{a.name}</span>
                      <span className="muted">
                        · {formatSize(a.size)} · {a.status === 'uploading' ? 'Uploading' : copy.assets.uploaded}
                      </span>
                      <button
                        type="button"
                        className="icon-button icon-button--tiny"
                        aria-label={`Remove ${a.name}`}
                        onClick={() => p.onRemoveAsset(a.id)}
                      >
                        <X size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button type="button" className="btn btn--small" onClick={() => assetInput.current?.click()}>
              {p.assets.length ? copy.assets.addMore : copy.assets.add}
            </button>
            <input
              ref={assetInput}
              type="file"
              multiple
              hidden
              accept="image/*,.pdf,.ppt,.pptx,.key"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])]
                e.target.value = ''
                if (files.length) p.onAddAssets(files)
              }}
            />
          </div>
          {noLogo && (
            <p className="notice notice--info">
              <ImageIcon size={16} aria-hidden="true" />
              {copy.assets.noLogo}
            </p>
          )}
        </section>

        <section className="dsection" aria-labelledby="ds-inspo">
          <h2 id="ds-inspo" className="dsection__title">
            <span className="dsection__num">2</span>
            {copy.inspiration.title}
            <span className="pill">{copy.inspiration.badge}</span>
            {counter && <span className="dsection__counter">{counter}</span>}
          </h2>
          <p className="muted">{copy.inspiration.help}</p>

          {unavailable && (
            <div className="link-row link-row--error">
              <Link2 size={14} aria-hidden="true" />
              <span>{unavailable.name}</span>
              <span className="link-row__error">{copy.inspiration.linkError}</span>
            </div>
          )}
          {!unavailable && !full && (
            <form className="link-row" onSubmit={addLink}>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder={copy.inspiration.linkPlaceholder}
                aria-label={copy.inspiration.linkPlaceholder}
              />
              <Link2 size={16} className="muted" aria-hidden="true" />
              <button type="submit" className="btn btn--small" disabled={!link.trim()}>
                {copy.inspiration.add}
              </button>
            </form>
          )}

          {(failedRef || unavailable) && (
            <p className="notice notice--error" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              {failedRef ? copy.inspiration.uploadErrorBanner : copy.inspiration.linkErrorBanner}
            </p>
          )}

          {p.references.length > 0 && (
            <ul className="ref-grid">
              {p.references.map((r) => (
                <li key={r.id} className={`ref ref--${r.status}`}>
                  <div className="ref__thumb">
                    {r.dataUrl && r.status !== 'failed' ? (
                      <img src={r.dataUrl} alt="" />
                    ) : r.kind === 'link' ? (
                      <Link2 size={16} aria-hidden="true" />
                    ) : (
                      <File size={16} aria-hidden="true" />
                    )}
                    <span className="ref__actions">
                      {(r.status === 'failed' || r.status === 'unavailable') && (
                        <button
                          type="button"
                          className="icon-button icon-button--tiny"
                          aria-label={`${copy.inspiration.retry}: ${r.name}`}
                          onClick={() => p.onRetryReference(r.id)}
                        >
                          <RotateCw size={12} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-button icon-button--tiny"
                        aria-label={`${copy.inspiration.remove} ${r.name}`}
                        onClick={() => p.onRemoveReference(r.id)}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  </div>
                  <p className="ref__name">{r.name}</p>
                  {r.status === 'uploading' ? (
                    <span className="ref__bar">
                      <span style={{ width: `${r.progress * 100}%` }} />
                    </span>
                  ) : (
                    <p className={`ref__meta${r.status === 'failed' || r.status === 'unavailable' ? ' is-error' : ''}`}>
                      {r.status === 'failed'
                        ? copy.inspiration.uploadFailed
                        : r.status === 'unavailable'
                          ? copy.inspiration.linkUnavailable
                          : r.kind === 'link'
                            ? `${copy.inspiration.website} · ${copy.inspiration.saved}`
                            : `${formatSize(r.size)} · ${copy.assets.uploaded}`}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}

          {!full && (
            <div
              className={`dropzone${dragging ? ' is-dragging' : ''}${p.references.length ? ' dropzone--compact' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={drop}
            >
              <span className="dropzone__icon" aria-hidden="true">
                <Hand size={18} />
              </span>
              <p className="dropzone__title">{copy.inspiration.dropTitle}</p>
              <p className="muted">{copy.inspiration.dropHelp}</p>
              <button type="button" className="btn btn--small" onClick={() => refInput.current?.click()}>
                {copy.inspiration.browse}
              </button>
              <input
                ref={refInput}
                type="file"
                multiple
                hidden
                accept="image/*"
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])]
                  e.target.value = ''
                  if (files.length) p.onAddReferenceFiles(files)
                }}
              />
            </div>
          )}
        </section>

        <section className="dsection" aria-labelledby="ds-describe">
          <h2 id="ds-describe" className="dsection__title">
            <span className="dsection__num">3</span>
            <label htmlFor="describe">{copy.describe.title}</label>
            <span className="pill">{copy.describe.badge}</span>
          </h2>
          <p className="muted">{copy.describe.help}</p>
          <textarea
            id="describe"
            rows={3}
            value={p.description}
            placeholder={copy.describe.placeholder}
            onChange={(e) => p.onDescription(e.target.value)}
          />
        </section>
      </div>
    </BuilderLayout>
  )
}

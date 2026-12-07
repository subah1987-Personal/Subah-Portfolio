import { useState } from 'react'
import { ChevronRight, CircleAlert, CirclePause, Globe, Package, Play, Workflow } from 'lucide-react'
import { AssistantPanel } from '../components/AssistantPanel'
import { BuilderLayout } from '../components/BuilderLayout'
import { SitePreview } from '../components/SitePreview'
import { builder, dashboard as d, emptyCatalog as e, siteGen } from '../content/copy'
import type { BrandBoard } from '../types'

export function EmptyCatalog(p: { count: number; onAdd: () => void; onExit: () => void; adding: boolean }) {
  return (
    <BuilderLayout
      onLeave={p.onExit}
      step={1}
      panel={<AssistantPanel content={e.assistant} />}
      footerRight={
        <button type="button" className="btn btn--dark" disabled>
          {builder.next} <ChevronRight size={16} />
        </button>
      }
    >
      <div className="empty">
        <div className="empty__card">
          <span className="empty__icon" aria-hidden="true">
            <Package size={20} />
          </span>
          <h1 tabIndex={-1}>{e.title}</h1>
          <p>{e.body}</p>
          <div className="empty__actions">
            <button type="button" className="btn btn--dark" onClick={p.onAdd} disabled={p.adding}>
              {p.adding ? 'Importing products…' : e.add}
            </button>
            <button type="button" className="btn" onClick={p.onExit}>
              {e.exit}
            </button>
          </div>
        </div>
        <p className="muted small empty__status">
          <Package size={13} aria-hidden="true" /> {e.status(p.count)}
        </p>
      </div>
    </BuilderLayout>
  )
}

export function SiteInterrupted(p: { board: BrandBoard; onRetry: () => void }) {
  const i = siteGen.interrupted
  const total = siteGen.stages.length
  return (
    <BuilderLayout title={i.crumb(total, total)} wide>
      <div className="interrupted">
        <p className="interrupted__brand">{p.board.brandName}</p>
        <div className="interrupted__card" role="alert">
          <span className="interrupted__icon" aria-hidden="true">
            <CircleAlert size={18} />
          </span>
          <p>{i.message}</p>
          <button type="button" className="btn btn--dark" onClick={p.onRetry}>
            {i.retry}
          </button>
        </div>
        <p className="muted small interrupted__status">
          <CirclePause size={13} className="err" aria-hidden="true" /> {i.status}
        </p>
        <div className="interrupted__preview-head muted small">
          <span>{i.preview}</span>
          <span>{i.previewStatus}</span>
        </div>
        <div className="interrupted__preview">
          <SitePreview board={p.board} />
        </div>
      </div>
    </BuilderLayout>
  )
}

export function SitesDashboard(p: { board: BrandBoard; onEditBrand: () => void }) {
  const [preview, setPreview] = useState(false)
  return (
    <div className="dash">
      <div className="dash__head">
        <h1 tabIndex={-1} className="dash__crumb">
          <Globe size={16} aria-hidden="true" /> <ChevronRight size={16} aria-hidden="true" /> {p.board.brandName}
          <span className="pill">• {d.draft}</span>
        </h1>
        <div className="dash__actions">
          <button type="button" className="btn btn--small" onClick={p.onEditBrand}>
            {d.manage}
          </button>
          <button type="button" className="btn btn--small btn--icon" aria-label="Preview site" onClick={() => setPreview(true)}>
            <Play size={14} />
          </button>
          <button type="button" className="btn btn--small btn--dark">
            {d.createPage}
          </button>
        </div>
      </div>

      <div className="dash__section-head">
        <h2>
          {d.pages} <span className="muted">{d.pagesCount}</span>
        </h2>
        <button type="button" className="text-button muted">
          {d.managePages}
        </button>
      </div>
      <div className="dash__pages">
        {d.pageList.map((pg) => (
          <article key={pg.name} className="page-card">
            <div className="page-card__thumb">
              <SitePreview board={p.board} variant="small" />
              <div className="page-card__buttons">
                <button type="button" className="btn btn--small">
                  {d.edit}
                </button>
                <button type="button" className="btn btn--small" onClick={() => setPreview(true)}>
                  {d.preview}
                </button>
              </div>
            </div>
            <div className="page-card__meta">
              <strong>{pg.name}</strong>
              <span className="muted">{pg.url}</span>
              <span className="muted small">{pg.edited}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="dash__section-head">
        <h2>
          {d.flows} <span className="muted">{d.flowsCount}</span>
        </h2>
        <button type="button" className="btn btn--small">
          {d.createFlow}
        </button>
      </div>
      <ul className="list">
        {d.flowList.map((f) => (
          <li key={f.url}>
            <span className="list__icon" aria-hidden="true">
              <Workflow size={14} />
            </span>
            <span className="list__text">
              <strong>{f.name}</strong>
              <span className="muted">{f.url}</span>
            </span>
            <button type="button" className="btn btn--small">
              {d.edit}
            </button>
            <button type="button" className="btn btn--small">
              {d.preview}
            </button>
          </li>
        ))}
      </ul>

      <h2 className="dash__activity-title">{d.activity}</h2>
      <ul className="list list--activity">
        {d.activityList.map((a) => (
          <li key={a.what}>
            <span className="avatar">{a.who === 'You' ? 'A' : 'JD'}</span>
            <span className="muted">{a.who}</span>
            <span className="list__grow">{a.what}</span>
            <span className="muted small">{a.when}</span>
          </li>
        ))}
      </ul>

      {preview && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Site preview" onClick={() => setPreview(false)}>
          <div className="overlay__inner" onClick={(ev) => ev.stopPropagation()}>
            <button type="button" className="btn btn--small overlay__close" onClick={() => setPreview(false)} autoFocus>
              Close preview
            </button>
            <SitePreview board={p.board} />
          </div>
        </div>
      )}
    </div>
  )
}

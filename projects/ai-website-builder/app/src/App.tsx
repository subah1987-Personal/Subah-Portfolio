import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { FlaskConical, X } from 'lucide-react'
import { AppShell } from './components/AppShell'
import { LeaveDialog } from './components/Dialog'
import { createBrandBoard, IMAGE_TYPES, looksLikeLogo, MAX_UPLOAD_BYTES, newId, readAsDataUrl, wait } from './lib/brand'
import { prototypeBar } from './content/copy'
import { clearState, initialState, loadState, saveState } from './lib/storage'
import { BrandBoardScreen } from './screens/BrandBoardScreen'
import { BrandDirection } from './screens/BrandDirection'
import { BrandGenerating, SiteGenerating } from './screens/Generating'
import { Home } from './screens/Home'
import { EmptyCatalog, SiteInterrupted, SitesDashboard } from './screens/Other'
import { PickVibe } from './screens/PickVibe'
import type { AppState, BrandAsset, Reference, Screen } from './types'
import './App.css'

const BUILDER_SCREENS: Screen[] = ['vibe', 'direction', 'board', 'empty-catalog']

interface Demo {
  failNextUpload: boolean
  failNextLink: boolean
  interruptSite: boolean
}

function restore(): AppState {
  const saved = loadState()
  if (!saved) return initialState
  // Leaving mid-generation: brand generation restarts; site generation resumes as interrupted.
  if (saved.screen === 'brand-gen') saved.screen = 'direction'
  if (saved.screen === 'site-gen') saved.screen = 'site-interrupted'
  return saved
}

export default function App() {
  const [state, setState] = useState<AppState>(restore)
  const [leaving, setLeaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [demo, setDemo] = useState<Demo>({ failNextUpload: false, failNextLink: false, interruptSite: false })
  const [demoOpen, setDemoOpen] = useState(false)
  const demoRef = useRef(demo)
  useEffect(() => {
    demoRef.current = demo
  }, [demo])
  const takeFlag = (k: keyof Demo) => {
    const on = demoRef.current[k]
    if (on) {
      demoRef.current = { ...demoRef.current, [k]: false }
      setDemo(demoRef.current)
    }
    return on
  }
  const files = useRef(new Map<string, File>())
  const stateRef = useRef(state)
  const skipAssets = useRef(false)
  const [skipping, setSkipping] = useState(false)
  const setSkip = (v: boolean) => {
    skipAssets.current = v
    setSkipping(v)
  }
  const main = useRef<HTMLDivElement>(null)

  useEffect(() => {
    stateRef.current = state
    saveState(state)
  }, [state])

  useEffect(() => {
    main.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [state.screen])

  const set = (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) =>
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }))
  const go = (screen: Screen) => set({ screen })

  const updateRef = (id: string, patch: Partial<Reference>) =>
    set((s) => ({ references: s.references.map((r) => (r.id === id ? { ...r, ...patch } : r)) }))
  const updateAsset = (id: string, patch: Partial<BrandAsset>) =>
    set((s) => ({ assets: s.assets.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))

  // ----- Uploads (simulated, with real file reading) -----

  async function addAssets(list: File[]) {
    for (const file of list) {
      const id = newId()
      const isImage = IMAGE_TYPES.includes(file.type)
      set((s) => ({
        assets: [
          ...s.assets,
          { id, name: file.name, size: file.size, dataUrl: null, isLogo: isImage && looksLikeLogo(file), status: 'uploading' },
        ],
      }))
      const dataUrl = isImage ? await readAsDataUrl(file).catch(() => null) : null
      await wait(900)
      updateAsset(id, { status: 'uploaded', dataUrl })
    }
  }

  async function uploadReference(id: string, file: File) {
    const shouldFail = takeFlag('failNextUpload') || !IMAGE_TYPES.includes(file.type) || file.size > MAX_UPLOAD_BYTES
    const dataUrl = shouldFail ? null : await readAsDataUrl(file).catch(() => null)
    for (const progress of [0.25, 0.5, 0.75]) {
      await wait(350)
      updateRef(id, { progress })
      if (shouldFail && progress === 0.5) {
        updateRef(id, { status: 'failed' })
        return
      }
    }
    await wait(350)
    updateRef(id, { status: 'uploaded', progress: 1, dataUrl })
  }

  function addReferenceFiles(list: File[]) {
    const room = 8 - stateRef.current.references.length
    for (const file of list.slice(0, Math.max(0, room))) {
      const id = newId()
      files.current.set(id, file)
      set((s) => ({
        references: [
          ...s.references,
          { id, kind: 'file', name: file.name, size: file.size, dataUrl: null, status: 'uploading', progress: 0.05 },
        ],
      }))
      uploadReference(id, file)
    }
  }

  async function checkLink(id: string, url: string) {
    const fail = takeFlag('failNextLink') || !/^(https?:\/\/)?[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(url)
    await wait(800)
    updateRef(id, { status: fail ? 'unavailable' : 'saved', progress: 1 })
  }

  function addLink(url: string) {
    const id = newId()
    const name = url.replace(/^https?:\/\//, '').replace(/\/$/, '')
    set((s) => ({
      references: [...s.references, { id, kind: 'link', name, size: 0, dataUrl: null, status: 'uploading', progress: 0.4 }],
    }))
    checkLink(id, url)
  }

  function retryReference(id: string) {
    const ref = stateRef.current.references.find((r) => r.id === id)
    if (!ref) return
    updateRef(id, { status: 'uploading', progress: 0.1 })
    if (ref.kind === 'link') checkLink(id, ref.name)
    else {
      const file = files.current.get(id)
      if (file) uploadReference(id, file)
      else updateRef(id, { status: 'failed' })
    }
  }

  // ----- Navigation -----

  const makeBoard = useCallback(() => {
    const s = stateRef.current
    return createBrandBoard(skipAssets.current ? { ...s, assets: [], references: [] } : s)
  }, [])

  function startBuilding() {
    if (state.catalogCount === 0) return go('empty-catalog')
    if (state.siteBuilt) return go('dashboard')
    go(state.resume && state.resume !== 'empty-catalog' ? state.resume : 'vibe')
  }

  function leave() {
    setLeaving(false)
    set((s) => ({ resume: BUILDER_SCREENS.includes(s.screen) ? s.screen : s.resume, screen: 'home' }))
  }

  async function importProducts() {
    setImporting(true)
    await wait(1200)
    setImporting(false)
    set({ catalogCount: 24, screen: 'vibe' })
  }

  function reset() {
    clearState()
    files.current.clear()
    setState(initialState)
    setDemo({ failNextUpload: false, failNextLink: false, interruptSite: false })
  }

  const s = state
  const inShell = s.screen === 'home' || s.screen === 'dashboard'

  let view: ReactNode = null
  switch (s.screen) {
    case 'home':
      view = (
        <Home
          catalogCount={s.catalogCount}
          inProgress={!!s.resume || s.siteBuilt}
          onBuild={startBuilding}
          onExploreTemplates={() => (s.catalogCount === 0 ? go('empty-catalog') : set({ screen: 'vibe', path: 'template' }))}
        />
      )
      break
    case 'empty-catalog':
      view = <EmptyCatalog count={s.catalogCount} adding={importing} onAdd={importProducts} onExit={() => go('home')} />
      break
    case 'vibe':
      view = (
        <PickVibe
          path={s.path}
          templateId={s.templateId}
          showTemplates={s.path === 'template'}
          onPath={(path) => set({ path })}
          onTemplate={(templateId) => set({ templateId })}
          onNext={() => {
            setSkip(false)
            go(s.path === 'template' ? 'brand-gen' : 'direction')
          }}
          onLeave={() => setLeaving(true)}
        />
      )
      break
    case 'direction':
      view = (
        <BrandDirection
          assets={s.assets}
          references={s.references}
          description={s.description}
          onAddAssets={addAssets}
          onRemoveAsset={(id) => set((st) => ({ assets: st.assets.filter((a) => a.id !== id) }))}
          onAddLink={addLink}
          onAddReferenceFiles={addReferenceFiles}
          onRetryReference={retryReference}
          onRemoveReference={(id) => set((st) => ({ references: st.references.filter((r) => r.id !== id) }))}
          onDescription={(description) => set({ description })}
          onBack={() => go('vibe')}
          onNext={() => {
            setSkip(false)
            go('brand-gen')
          }}
          onSkip={() => {
            setSkip(true)
            go('brand-gen')
          }}
          onLeave={() => setLeaving(true)}
        />
      )
      break
    case 'brand-gen':
      view = (
        <BrandGenerating
          makeBoard={makeBoard}
          description={skipping ? '' : s.description}
          onDone={(board) => set({ board, screen: 'board' })}
          onLeave={() => setLeaving(true)}
        />
      )
      break
    case 'board':
      view = s.board && (
        <BrandBoardScreen
          board={s.board}
          onChange={(patch) => set((st) => ({ board: st.board && { ...st.board, ...patch } }))}
          onBack={() => go(s.path === 'template' ? 'vibe' : 'direction')}
          onBuild={() => set({ screen: 'site-gen', siteStage: 0 })}
          onLeave={() => setLeaving(true)}
        />
      )
      break
    case 'site-gen':
      view = s.board && (
        <SiteGenerating
          board={s.board}
          startStage={s.siteStage}
          interruptAtFinal={demo.interruptSite}
          onStage={(siteStage) => set({ siteStage })}
          onInterrupted={() => {
            setDemo((d) => ({ ...d, interruptSite: false }))
            go('site-interrupted')
          }}
          onDone={() => set({ screen: 'dashboard', siteBuilt: true, resume: null })}
        />
      )
      break
    case 'site-interrupted':
      view = s.board && <SiteInterrupted board={s.board} onRetry={() => go('site-gen')} />
      break
    case 'dashboard':
      view = s.board && <SitesDashboard board={s.board} onEditBrand={() => go('board')} />
      break
  }
  // A saved state can point at a screen whose data is missing.
  if (!view) view = <Home catalogCount={s.catalogCount} inProgress={false} onBuild={startBuilding} onExploreTemplates={() => go('vibe')} />

  return (
    <div className="app" ref={main}>
      <div className="proto-bar" role="note">
        <span className="proto-bar__label">
          <FlaskConical size={13} aria-hidden="true" /> {prototypeBar.label}
        </span>
        <span className="proto-bar__note">{prototypeBar.note}</span>
        <span className="proto-bar__links">
          <a href={prototypeBar.caseStudyUrl} target="_blank" rel="noreferrer">
            {prototypeBar.caseStudy}
          </a>
          <button type="button" aria-expanded={demoOpen} aria-controls="demo-controls" onClick={() => setDemoOpen((o) => !o)}>
            {prototypeBar.demo}
          </button>
        </span>
      </div>
      {inShell ? (
        <AppShell
          active={s.screen === 'dashboard' ? 'Sites' : 'Home'}
          onNavigate={(item) => {
            if (item === 'Home') go('home')
            if (item === 'Sites' && s.siteBuilt) go('dashboard')
          }}
        >
          {view}
        </AppShell>
      ) : (
        view
      )}

      {leaving && <LeaveDialog onLeave={leave} onStay={() => setLeaving(false)} />}

      {demoOpen && (
        <aside id="demo-controls" className="demo" aria-label="Prototype demo controls">
          <div className="demo__head">
            <strong>
              <FlaskConical size={14} /> {prototypeBar.demo}
            </strong>
            <button type="button" className="icon-button icon-button--tiny" aria-label="Hide demo controls" onClick={() => setDemoOpen(false)}>
              <X size={14} />
            </button>
          </div>
          <p>Trigger the recovery states from the design.</p>
          <label>
            <input
              type="checkbox"
              checked={s.catalogCount === 0}
              onChange={(e) => set({ catalogCount: e.target.checked ? 0 : 24 })}
            />
            Start with an empty catalog
          </label>
          <label>
            <input type="checkbox" checked={demo.failNextLink} onChange={(e) => setDemo({ ...demo, failNextLink: e.target.checked })} />
            Next inspiration link can’t be opened
          </label>
          <label>
            <input type="checkbox" checked={demo.failNextUpload} onChange={(e) => setDemo({ ...demo, failNextUpload: e.target.checked })} />
            Next reference upload fails
          </label>
          <label>
            <input type="checkbox" checked={demo.interruptSite} onChange={(e) => setDemo({ ...demo, interruptSite: e.target.checked })} />
            Interrupt site generation
          </label>
          <p className="demo__hint">No logo: upload brand assets without “logo” in the file name.</p>
          <button type="button" className="text-button" onClick={reset}>
            Reset prototype
          </button>
        </aside>
      )}
    </div>
  )
}

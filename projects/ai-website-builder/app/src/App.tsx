import { useEffect, useRef, useState } from 'react'
import { Assistant } from './components/Assistant'
import { Stepper } from './components/Stepper'
import { demo, recovery } from './content/messages'
import { clearState, initialState, loadState, saveState } from './lib/storage'
import { BrandBoardReview } from './steps/BrandBoardReview'
import { BrandInputs } from './steps/BrandInputs'
import { Generating } from './steps/Generating'
import { SiteEditor } from './steps/SiteEditor'
import { StartChoice } from './steps/StartChoice'
import type { AppState, StepId } from './types'
import './App.css'

function restore(): { state: AppState; restored: boolean } {
  const saved = loadState()
  if (!saved || (saved.step === 'start' && !saved.path)) return { state: initialState, restored: false }
  // Leaving mid-generation counts as an interruption, so the user can resume.
  if (saved.step === 'generating') saved.generation.interrupted = true
  return { state: saved, restored: true }
}

export default function App() {
  const [{ state: firstState, restored }] = useState(restore)
  const [state, setState] = useState<AppState>(firstState)
  const [showRestored, setShowRestored] = useState(restored)
  const [failNextLink, setFailNextLink] = useState(false)
  const [interruptNext, setInterruptNext] = useState(false)
  const headingFocus = useRef<HTMLElement>(null)

  useEffect(() => saveState(state), [state])

  // Move focus to the new step's heading so screen reader users hear the change.
  useEffect(() => {
    headingFocus.current?.querySelector('h1')?.focus()
  }, [state.step])

  const update = (patch: Partial<AppState>) => setState((s) => ({ ...s, ...patch }))
  const go = (step: StepId) => {
    setShowRestored(false)
    update({ step })
  }

  function reset() {
    clearState()
    setState(initialState)
    setShowRestored(false)
  }

  const { inputs } = state

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">
          <span aria-hidden="true">✦</span> Site Builder
        </span>
        <Stepper current={state.step} />
      </header>

      <main ref={headingFocus} className="app__main">
        {showRestored && <Assistant tone="success">{recovery.restored}</Assistant>}

        {state.step === 'start' && (
          <StartChoice
            selected={state.path}
            onChoose={(path) => {
              update({ path })
              go('inputs')
            }}
          />
        )}

        {state.step === 'inputs' && state.path && (
          <BrandInputs
            path={state.path}
            inputs={inputs}
            onChange={(patch) => setState((s) => ({ ...s, inputs: { ...s.inputs, ...patch } }))}
            onSwitchPath={() => update({ path: state.path === 'template' ? 'brand' : 'template' })}
            onBack={() => go('start')}
            onSubmit={() => {
              setShowRestored(false)
              update({
                step: 'generating',
                generation: { completed: [], interrupted: false },
                board: null,
                site: null,
              })
            }}
            failNextLink={failNextLink}
            onLinkFailureUsed={() => setFailNextLink(false)}
          />
        )}

        {state.step === 'generating' && (
          <Generating
            inputs={inputs}
            state={state.generation}
            onProgress={(completed) =>
              setState((s) => ({ ...s, generation: { ...s.generation, completed } }))
            }
            onInterrupted={() =>
              setState((s) => ({ ...s, generation: { ...s.generation, interrupted: true } }))
            }
            onResume={() => {
              setShowRestored(false)
              setState((s) => ({ ...s, generation: { ...s.generation, interrupted: false } }))
            }}
            onRestart={() => {
              setShowRestored(false)
              update({ generation: { completed: [], interrupted: false } })
            }}
            onDone={(board) => update({ board, step: 'board' })}
            interruptNext={interruptNext}
            onInterruptUsed={() => setInterruptNext(false)}
          />
        )}

        {state.step === 'board' && state.board && state.path && (
          <BrandBoardReview
            name={inputs.businessName}
            path={state.path}
            board={state.board}
            onChange={(patch) => setState((s) => ({ ...s, board: s.board && { ...s.board, ...patch } }))}
            onBack={() => go('inputs')}
            onContinue={() => {
              setShowRestored(false)
              update({
                step: 'site',
                site: state.site ?? { headline: `Welcome to ${inputs.businessName}`, about: inputs.description },
              })
            }}
          />
        )}

        {state.step === 'site' && state.board && state.site && (
          <SiteEditor
            name={inputs.businessName}
            description={inputs.description}
            board={state.board}
            content={state.site}
            onChange={(patch) => setState((s) => ({ ...s, site: s.site && { ...s.site, ...patch } }))}
            onBack={() => go('board')}
            onStartOver={reset}
          />
        )}
      </main>

      <aside className="demo" aria-labelledby="demo-title">
        <h2 id="demo-title">{demo.title}</h2>
        <p>{demo.help}</p>
        <label>
          <input type="checkbox" checked={failNextLink} onChange={(e) => setFailNextLink(e.target.checked)} />
          {demo.failNextLink}
        </label>
        <label>
          <input type="checkbox" checked={interruptNext} onChange={(e) => setInterruptNext(e.target.checked)} />
          {demo.interruptGeneration}
        </label>
        <button type="button" className="link-button" onClick={reset}>
          {demo.reset}
        </button>
      </aside>

      <footer className="app__footer">
        A prototype by{' '}
        <a href="https://www.subahsportfolio.com/ai-website-build">Subah Shekar</a>. The AI is simulated in the
        browser, and nothing you enter leaves your device.
      </footer>
    </div>
  )
}

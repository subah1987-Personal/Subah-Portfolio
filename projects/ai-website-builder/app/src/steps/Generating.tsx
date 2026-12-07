import { useEffect, useRef } from 'react'
import { Assistant } from '../components/Assistant'
import { fontPairById } from '../content/catalog'
import { generation as copy, recovery } from '../content/messages'
import { choosePalette, pickFontPair, wait, writeTagline } from '../lib/simulatedAi'
import type { BrandBoard, BrandInputs, GenerationStageId, GenerationState } from '../types'

const order: GenerationStageId[] = ['reading', 'palette', 'type', 'board']
const STAGE_MS = 1300

interface Props {
  inputs: BrandInputs
  state: GenerationState
  onProgress: (completed: GenerationStageId[]) => void
  onInterrupted: () => void
  onResume: () => void
  onRestart: () => void
  onDone: (board: BrandBoard) => void
  interruptNext: boolean
  onInterruptUsed: () => void
}

function predictedSource(inputs: BrandInputs): BrandBoard['paletteSource'] {
  if (inputs.colors.length) return 'colors'
  if (inputs.logoDataUrl) return 'logo'
  if (inputs.templateId) return 'template'
  return 'description'
}

export function Generating(props: Props) {
  const { inputs, state } = props
  const latest = useRef(props)
  useEffect(() => {
    latest.current = props
  })

  useEffect(() => {
    if (state.interrupted) return
    let cancelled = false

    async function run() {
      const inputs = latest.current.inputs
      const done = [...latest.current.state.completed]
      for (const stage of order) {
        if (done.includes(stage)) continue
        await wait(STAGE_MS)
        if (cancelled) return
        if (stage === 'board') {
          const { palette, source } = await choosePalette(inputs)
          if (cancelled) return
          latest.current.onDone({
            palette,
            paletteSource: source,
            fontPairId: pickFontPair(inputs),
            toneWords: inputs.toneWords.length ? inputs.toneWords : ['Friendly'],
            tagline: writeTagline(inputs),
            logoDataUrl: inputs.logoDataUrl,
          })
          return
        }
        done.push(stage)
        latest.current.onProgress([...done])
        if (latest.current.interruptNext && done.length === 2) {
          latest.current.onInterruptUsed()
          latest.current.onInterrupted()
          return
        }
      }
    }
    run()
    return () => {
      cancelled = true
    }
    // Restart the run only when the interrupted flag changes.
  }, [state.interrupted])

  const current = order.find((s) => !state.completed.includes(s))
  const tone = (inputs.toneWords[0] ?? fontPairById(pickFontPair(inputs)).mood).toLowerCase()

  function activeText(stage: GenerationStageId): string {
    switch (stage) {
      case 'reading':
        return copy.stages.reading.active(inputs.businessName || 'your business')
      case 'palette':
        return copy.stages.palette.active(copy.paletteSource[predictedSource(inputs)])
      case 'type':
        return copy.stages.type.active(tone)
      case 'board':
        return copy.stages.board.active()
    }
  }

  return (
    <section className="step" aria-labelledby="gen-title">
      <h1 tabIndex={-1} id="gen-title">{copy.title}</h1>
      <Assistant>{copy.intro}</Assistant>

      <ol className="stages">
        {order.map((stage) => {
          const isDone = state.completed.includes(stage)
          const isActive = stage === current && !state.interrupted
          return (
            <li key={stage} className={isDone ? 'is-done' : isActive ? 'is-active' : 'is-waiting'}>
              <span className="stages__icon" aria-hidden="true">
                {isDone ? '✓' : isActive ? <span className="spinner" /> : '○'}
              </span>
              <span>
                <strong>{copy.stages[stage].label}</strong>
                {isActive && <span className="stages__detail">{activeText(stage)}</span>}
              </span>
            </li>
          )
        })}
      </ol>

      {!state.interrupted && current && (
        <Assistant live>{activeText(current)}</Assistant>
      )}

      {state.interrupted && (
        <Assistant
          tone="warning"
          live
          action={
            <div className="actions actions--inline">
              <button type="button" className="button" onClick={props.onResume}>
                {recovery.resume}
              </button>
              <button type="button" className="button button--ghost" onClick={props.onRestart}>
                {recovery.restartGeneration}
              </button>
            </div>
          }
        >
          {recovery.interrupted(state.completed.length, order.length)}
        </Assistant>
      )}
    </section>
  )
}

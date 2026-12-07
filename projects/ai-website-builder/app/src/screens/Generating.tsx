import { useEffect, useRef, useState } from 'react'
import { AssistantPanel } from '../components/AssistantPanel'
import { BuilderLayout } from '../components/BuilderLayout'
import { Orbit } from '../components/Orbit'
import { SitePreview } from '../components/SitePreview'
import { account, brandGen, siteGen } from '../content/copy'
import { defaultPalette, fonts } from '../content/templates'
import { wait } from '../lib/brand'
import type { BrandBoard } from '../types'

const STAGE_MS = 2000

interface BrandProps {
  makeBoard: () => Promise<BrandBoard>
  description: string
  onDone: (board: BrandBoard) => void
  onLeave: () => void
}

/** Stage 1: building the brand board. */
export function BrandGenerating({ makeBoard, description, onDone, onLeave }: BrandProps) {
  const [stage, setStage] = useState(0)
  const [board, setBoard] = useState<BrandBoard | null>(null)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const result = await makeBoard()
      if (cancelled) return
      setBoard(result)
      for (let i = 1; i < brandGen.stages.length; i++) {
        await wait(STAGE_MS)
        if (cancelled) return
        setStage(i)
      }
      await wait(STAGE_MS)
      if (!cancelled) done.current(result)
    })()
    return () => {
      cancelled = true
    }
    // Run once per visit to this screen.
  }, [makeBoard])

  const s = brandGen.stages[stage]
  const last = stage === brandGen.stages.length - 1
  // The visual-direction line reflects what the person wrote, when they wrote something.
  const detail = stage === 1 && description.trim() ? `Finding a visual language for ${summarize(description)}` : s.detail

  return (
    <BuilderLayout onLeave={onLeave} panel={<AssistantPanel content={brandGen.assistant} />}>
      <div className="generating">
        <Orbit
          brandName={account.company}
          status={s.status}
          detail={detail}
          footnote={last ? brandGen.almost : brandGen.wait}
          progress={(stage + 1) / (brandGen.stages.length + 0.6)}
          palette={board?.palette ?? defaultPalette}
          headingFont={board?.headingFont ?? fonts.fraunces.name}
          images={board?.artImages ?? []}
        />
      </div>
    </BuilderLayout>
  )
}

interface SiteProps {
  board: BrandBoard
  startStage: number
  interruptAtFinal: boolean
  onStage: (n: number) => void
  onInterrupted: () => void
  onDone: () => void
}

/** Stage 2: building the site from the confirmed brand board. */
export function SiteGenerating({ board, startStage, interruptAtFinal, onStage, onInterrupted, onDone }: SiteProps) {
  const [stage, setStage] = useState(startStage)
  const [agent, setAgent] = useState(false)
  const cb = useRef({ onStage, onInterrupted, onDone, interruptAtFinal })
  useEffect(() => {
    cb.current = { onStage, onInterrupted, onDone, interruptAtFinal }
  })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      for (let i = startStage; i < siteGen.stages.length; i++) {
        setStage(i)
        cb.current.onStage(i)
        await wait(STAGE_MS)
        if (cancelled) return
        if (i === siteGen.stages.length - 1 && cb.current.interruptAtFinal) {
          cb.current.onInterrupted()
          return
        }
      }
      cb.current.onDone()
    })()
    return () => {
      cancelled = true
    }
  }, [startStage])

  const s = siteGen.stages[stage]
  return (
    <BuilderLayout
      title={null}
      onAskAgent={() => setAgent(!agent)}
      wide={!agent}
      panel={agent ? <AssistantPanel content={siteGen.assistant} onClose={() => setAgent(false)} /> : undefined}
    >
      <div className="site-gen">
        <div className="site-gen__orbit">
          <Orbit
            brandName={board.brandName}
            status={s.status}
            detail={s.detail}
            progress={(stage + 1) / (siteGen.stages.length + 0.3)}
            palette={board.palette}
            headingFont={board.headingFont}
            images={board.artImages}
            highlight={[1, 1, 0, -1][stage]}
          />
        </div>
        <div className={`site-gen__preview site-gen__preview--${stage}`}>
          <SitePreview board={board} />
        </div>
      </div>
    </BuilderLayout>
  )
}

function summarize(text: string) {
  const t = text.trim().replace(/[.!?].*$/, '').toLowerCase()
  return t.length > 48 ? t.slice(0, 45).replace(/\s+\S*$/, '') + '…' : t
}

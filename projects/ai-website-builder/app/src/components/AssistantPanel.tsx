import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUp, ChevronDown, Copy, Pencil, Plus, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { chatFallback, type AssistantContent } from '../content/copy'
import { wait } from '../lib/brand'

interface Turn {
  from: 'user' | 'assistant'
  text: string
}

interface Props {
  content: AssistantContent
  onClose?: () => void
}

/**
 * The optional AI assistant beside the builder. Suggested questions get
 * scripted answers; free text gets a short, honest fallback.
 */
export function AssistantPanel({ content, onClose }: Props) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [turns, typing])

  async function ask(question: string, answer: string) {
    setTurns((t) => [...t, { from: 'user', text: question }])
    setTyping(true)
    await wait(700)
    setTyping(false)
    setTurns((t) => [...t, { from: 'assistant', text: answer }])
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const q = draft.trim()
    if (!q) return
    setDraft('')
    const chip = content.chips.find((c) => c.label.toLowerCase() === q.toLowerCase())
    ask(q, chip?.answer ?? chatFallback)
  }

  return (
    <aside className="assistant" aria-label="AI assistant">
      {content.header && (
        <div className="assistant__header">
          <div className="assistant__header-row">
            <strong>{content.header.title}</strong>
            <span className="assistant__optional">Optional assistance</span>
          </div>
          <p>{content.header.subtitle}</p>
        </div>
      )}
      <div className="assistant__conversation">
        <button type="button" className="assistant__convo-title">
          {content.conversation} <ChevronDown size={16} />
        </button>
        <div className="assistant__tools">
          <button type="button" className="icon-button" aria-label="New conversation" onClick={() => setTurns([])}>
            <Pencil size={14} />
          </button>
          {onClose && (
            <button type="button" className="icon-button" aria-label="Close assistant" onClick={onClose}>
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="assistant__messages" ref={listRef} aria-live="polite">
        <div className="assistant__message">
          {content.message.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <Feedback />
        </div>
        {turns.map((t, i) =>
          t.from === 'user' ? (
            <p key={i} className="assistant__user">
              {t.text}
            </p>
          ) : (
            <div key={i} className="assistant__message">
              <p>{t.text}</p>
              <Feedback />
            </div>
          ),
        )}
        {typing && (
          <p className="assistant__typing" aria-label="Assistant is typing">
            <span />
            <span />
            <span />
          </p>
        )}
      </div>

      <div className="assistant__chips">
        <span>{content.chipsLabel}</span>
        {content.chips.map((c) => (
          <button key={c.label} type="button" className="chip" onClick={() => ask(c.label, c.answer)} disabled={typing}>
            {c.label}
          </button>
        ))}
      </div>

      <form className="assistant__input" onSubmit={submit}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={content.placeholder}
          aria-label="Message the assistant"
        />
        <button type="button" className="icon-button" aria-label="Attach">
          <Plus size={18} />
        </button>
        <button type="submit" className="assistant__send" aria-label="Send" disabled={!draft.trim()}>
          <ArrowUp size={16} />
        </button>
      </form>
    </aside>
  )
}

function Feedback() {
  const [vote, setVote] = useState<'up' | 'down' | null>(null)
  return (
    <div className="assistant__feedback">
      <button type="button" className="icon-button" aria-label="Copy">
        <Copy size={14} />
      </button>
      <button
        type="button"
        className={`icon-button${vote === 'up' ? ' is-on' : ''}`}
        aria-label="Helpful"
        aria-pressed={vote === 'up'}
        onClick={() => setVote(vote === 'up' ? null : 'up')}
      >
        <ThumbsUp size={14} />
      </button>
      <button
        type="button"
        className={`icon-button${vote === 'down' ? ' is-on' : ''}`}
        aria-label="Not helpful"
        aria-pressed={vote === 'down'}
        onClick={() => setVote(vote === 'down' ? null : 'down')}
      >
        <ThumbsDown size={14} />
      </button>
    </div>
  )
}

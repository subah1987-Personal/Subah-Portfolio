import { Assistant } from '../components/Assistant'
import { start } from '../content/messages'
import type { StartPath } from '../types'

interface Props {
  selected: StartPath | null
  onChoose: (path: StartPath) => void
}

export function StartChoice({ selected, onChoose }: Props) {
  const options: { id: StartPath; icon: string; label: string; body: string }[] = [
    { id: 'template', icon: '▦', ...start.template },
    { id: 'brand', icon: '◐', ...start.brand },
  ]
  return (
    <section className="step" aria-labelledby="start-title">
      <h1 tabIndex={-1} id="start-title">{start.title}</h1>
      <Assistant>{start.assistant}</Assistant>
      <div className="choice-grid">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`choice-card${selected === o.id ? ' is-selected' : ''}`}
            onClick={() => onChoose(o.id)}
          >
            <span className="choice-card__icon" aria-hidden="true">
              {o.icon}
            </span>
            <span className="choice-card__label">{o.label}</span>
            <span className="choice-card__body">{o.body}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

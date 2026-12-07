import type { StepId } from '../types'

const steps: { id: StepId; label: string }[] = [
  { id: 'start', label: 'Start' },
  { id: 'inputs', label: 'Your brand' },
  { id: 'generating', label: 'Create' },
  { id: 'board', label: 'Review' },
  { id: 'site', label: 'Edit site' },
]

export function Stepper({ current }: { current: StepId }) {
  const index = steps.findIndex((s) => s.id === current)
  return (
    <nav aria-label="Progress">
      <ol className="stepper">
        {steps.map((s, i) => (
          <li
            key={s.id}
            className={i < index ? 'is-done' : i === index ? 'is-current' : undefined}
            aria-current={i === index ? 'step' : undefined}
          >
            <span className="stepper__dot" aria-hidden="true">
              {i < index ? '✓' : i + 1}
            </span>
            <span className="stepper__label">{s.label}</span>
          </li>
        ))}
      </ol>
    </nav>
  )
}

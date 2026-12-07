import type { ReactNode } from 'react'

type Tone = 'info' | 'warning' | 'success'

interface Props {
  children: ReactNode
  tone?: Tone
  live?: boolean
  action?: ReactNode
}

/** A message from the AI assistant. Recovery messages use the warning tone. */
export function Assistant({ children, tone = 'info', live = false, action }: Props) {
  return (
    <div
      className={`assistant assistant--${tone}`}
      role={live ? 'status' : undefined}
      aria-live={live ? 'polite' : undefined}
    >
      <span className="assistant__avatar" aria-hidden="true">
        ✦
      </span>
      <div className="assistant__body">
        <span className="visually-hidden">Assistant: </span>
        <p>{children}</p>
        {action && <div className="assistant__action">{action}</div>}
      </div>
    </div>
  )
}

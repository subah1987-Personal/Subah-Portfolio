import { useEffect, useRef } from 'react'
import { LogOut, X } from 'lucide-react'
import { leaveDialog } from '../content/copy'

interface Props {
  onLeave: () => void
  onStay: () => void
}

export function LeaveDialog({ onLeave, onStay }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="leave-title" onCancel={onStay}>
      <div className="dialog__top">
        <span className="dialog__icon" aria-hidden="true">
          <LogOut size={18} />
        </span>
        <button type="button" className="icon-button" aria-label="Close" onClick={onStay}>
          <X size={18} />
        </button>
      </div>
      <h2 id="leave-title">{leaveDialog.title}</h2>
      <p>{leaveDialog.body}</p>
      <div className="dialog__actions">
        <button type="button" className="btn btn--dark" onClick={onLeave}>
          {leaveDialog.leave}
        </button>
        <button type="button" className="btn" onClick={onStay} autoFocus>
          {leaveDialog.stay}
        </button>
      </div>
    </dialog>
  )
}

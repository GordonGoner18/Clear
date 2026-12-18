import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import './top-notice.css'

type Props = {
  children: ReactNode
  onDismiss: () => void
}

export function TopNotice({ children, onDismiss }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) onDismiss()
    }
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) onDismiss()
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOutside)
    }
  }, [onDismiss])

  return createPortal(
    <div className="top-notice" ref={panel}>
      <button
        type="button"
        className="icon-btn notice-close"
        aria-label="Закрыть уведомление"
        onClick={onDismiss}
      >
        <X size={23} />
      </button>
      <div role="status" aria-atomic="true">
        {children}
      </div>
    </div>,
    document.body,
  )
}

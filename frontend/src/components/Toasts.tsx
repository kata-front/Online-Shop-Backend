import { useEffect } from 'react'

import { useAppDispatch, useAppSelector } from '../app/hooks'
import { removeToast, type Toast } from '../features/ui/uiSlice'
import { IconClose } from './Icons'

function ToastCard({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const timer = setTimeout(() => dispatch(removeToast(toast.id)), 4500)
    return () => clearTimeout(timer)
  }, [toast.id, dispatch])

  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <span className="toast-dot" />
      <span className="toast-message">{toast.message}</span>
      <button
        className="toast-close"
        onClick={() => dispatch(removeToast(toast.id))}
        aria-label="Закрыть"
      >
        <IconClose width={15} height={15} />
      </button>
    </div>
  )
}

export default function Toasts() {
  const toasts = useAppSelector((state) => state.ui.toasts)
  return (
    <div className="toasts">
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

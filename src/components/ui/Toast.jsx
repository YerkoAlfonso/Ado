import { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react'
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react'

const ToastContext = createContext(null)

let toastId = 0

const TOAST_STYLES = {
  success: { icon: CheckCircle2, wrapper: 'border-green-200 bg-green-50', iconColor: 'text-green-600', label: 'text-green-800' },
  error: { icon: XCircle, wrapper: 'border-red-200 bg-red-50', iconColor: 'text-red-600', label: 'text-red-800' },
  warning: { icon: AlertTriangle, wrapper: 'border-amber-200 bg-amber-50', iconColor: 'text-amber-600', label: 'text-amber-800' },
  info: { icon: Info, wrapper: 'border-blue-200 bg-blue-50', iconColor: 'text-blue-600', label: 'text-blue-800' }
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
    if (timers.current[id]) {
      clearTimeout(timers.current[id])
      delete timers.current[id]
    }
  }, [])

  const push = useCallback((type, message, duration = 4000) => {
    const id = ++toastId
    setToasts(prev => [...prev, { id, type, message }])
    timers.current[id] = setTimeout(() => dismiss(id), duration)
  }, [dismiss])

  const toast = useMemo(() => ({
    success: (msg) => push('success', msg),
    error: (msg) => push('error', msg, 6000),
    warning: (msg) => push('warning', msg, 5000),
    info: (msg) => push('info', msg)
  }), [push])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
        {toasts.map(t => {
          const style = TOAST_STYLES[t.type] || TOAST_STYLES.info
          const Icon = style.icon
          return (
            <div
              key={t.id}
              role="status"
              className={`flex items-start gap-2.5 border rounded-lg shadow-lg px-3.5 py-3 animate-[toast-in_0.2s_ease-out] ${style.wrapper}`}
            >
              <Icon size={18} className={`mt-0.5 shrink-0 ${style.iconColor}`} />
              <p className={`text-sm flex-1 break-words ${style.label}`}>{t.message}</p>
              <button
                onClick={() => dismiss(t.id)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Cerrar notificación"
              >
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider')
  return ctx
}

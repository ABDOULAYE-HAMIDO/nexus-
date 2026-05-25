import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { clsx } from 'clsx'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface ToastProps {
  type: ToastType
  message: string
  onClose: () => void
}

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const colorMap = {
  success: 'border-green-500 bg-green-500/10',
  error: 'border-red-500 bg-red-500/10',
  warning: 'border-yellow-500 bg-yellow-500/10',
  info: 'border-blue-500 bg-blue-500/10',
}

export function Toast({ type, message, onClose }: ToastProps) {
  const Icon = iconMap[type]

  return (
    <div
      className={clsx(
        'flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg animate-slide-up',
        colorMap[type]
      )}
    >
      <Icon size={20} className="shrink-0" />
      <p className="flex-1 text-sm text-text-primary">{message}</p>
      <button onClick={onClose} className="shrink-0 text-text-secondary hover:text-text-primary">
        <X size={16} />
      </button>
    </div>
  )
}

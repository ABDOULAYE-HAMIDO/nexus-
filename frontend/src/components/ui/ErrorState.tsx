import { AlertTriangle, type LucideIcon } from 'lucide-react'
import { Button } from './Button'

interface ErrorStateProps {
  icon?: LucideIcon
  title?: string
  message?: string
  retryLabel?: string
  onRetry?: () => void
}

export function ErrorState({
  icon: Icon = AlertTriangle,
  title = 'Une erreur est survenue',
  message,
  retryLabel = 'Réessayer',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Icon size={48} className="text-red-500 mb-4" />
      <h3 className="text-lg font-display font-semibold text-text-primary mb-1">{title}</h3>
      {message && (
        <p className="text-sm text-text-secondary max-w-sm">{message}</p>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  )
}

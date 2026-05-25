import { clsx } from 'clsx'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'primary' | 'secondary' | 'premium' | 'success' | 'warning' | 'error'
  size?: 'sm' | 'md'
  className?: string
}

const variantClasses = {
  default: 'bg-accent-blue/20 text-accent-blue',
  primary: 'bg-accent-red/20 text-accent-red',
  secondary: 'bg-[rgba(255,255,255,0.08)] text-text-secondary',
  premium: 'bg-gold/20 text-gold',
  success: 'bg-green-500/20 text-green-400',
  warning: 'bg-yellow-500/20 text-yellow-400',
  error: 'bg-red-500/20 text-red-400',
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {children}
    </span>
  )
}

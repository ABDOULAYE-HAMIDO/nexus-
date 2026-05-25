/**
 * Composant Button réutilisable.
 *
 * Variants : primary, secondary, ghost, danger, outline
 * Sizes : sm, md, lg
 * États : loading (spinner), disabled, avec icône
 *
 * Props :
 * - variant: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
 * - size: 'sm' | 'md' | 'lg'
 * - loading: boolean — affiche un spinner et désactive le bouton
 * - icon: ReactNode — icône Lucide à gauche du texte
 * - iconRight: ReactNode — icône Lucide à droite du texte
 * - fullWidth: boolean
 * - ...props: tous les props natifs d'un <button>
 */
import React from 'react'
import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
  iconRight?: React.ReactNode
  fullWidth?: boolean
}

const variantClasses = {
  primary: 'bg-accent-red text-white hover:bg-[#d63a52] active:bg-[#c03047]',
  secondary: 'bg-secondary-dark text-text-primary hover:bg-[#1e2d4a] border border-[rgba(255,255,255,0.08)]',
  ghost: 'bg-transparent text-text-secondary hover:bg-[rgba(255,255,255,0.05)] hover:text-text-primary',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  outline: 'bg-transparent border border-accent-red text-accent-red hover:bg-accent-red hover:text-white',
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-base gap-2',
  lg: 'px-6 py-3 text-lg gap-2.5',
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconRight,
      fullWidth = false,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={clsx(
          // Base
          'inline-flex items-center justify-center font-medium rounded-md',
          'transition-colors duration-200',
          'focus:outline-none focus:ring-2 focus:ring-accent-red focus:ring-offset-2 focus:ring-offset-primary-dark',
          // Disabled
          isDisabled && 'opacity-50 cursor-not-allowed',
          // Variants & Sizes
          variantClasses[variant],
          sizeClasses[size],
          // Full width
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} className="animate-spin" />
        ) : icon ? (
          <span className="shrink-0">{icon}</span>
        ) : null}
        {children && <span>{children}</span>}
        {!loading && iconRight && <span className="shrink-0">{iconRight}</span>}
      </button>
    )
  }
)

Button.displayName = 'Button'

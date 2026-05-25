import { useState } from 'react'
import { clsx } from 'clsx'

interface LazyImageProps {
  src: string
  alt: string
  className?: string
  width?: number
  height?: number
  fallback?: string
}

export function LazyImage({ src, alt, className, width, height, fallback }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  return (
    <div className={clsx('relative overflow-hidden bg-secondary-dark', className)} style={{ width, height }}>
      {!loaded && !error && (
        <div className="absolute inset-0 animate-pulse bg-secondary-dark" />
      )}
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center text-text-secondary">
          {fallback || '?'}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={clsx(
            'w-full h-full object-cover transition-opacity duration-300',
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}
    </div>
  )
}

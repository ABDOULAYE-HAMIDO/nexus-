import { Sparkles } from 'lucide-react'

interface AvatarProps {
  src?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  username?: string
  status?: 'online' | 'away' | 'offline'
  isPremium?: boolean
  className?: string
}

export function Avatar({ src, size = 'md', username, status, isPremium, className }: AvatarProps) {
  const sizeMap = { xs: 36, sm: 32, md: 44, lg: 80, xl: 120 }
  const px = sizeMap[size]
  const initials = username?.charAt(0).toUpperCase() || '?'
  return (
    <div className={`relative inline-flex shrink-0 ${className || ''}`} style={{ width: px, height: px }}>
      {src ? (
        <img src={src} alt={username || ''} className="rounded-full w-full h-full object-cover" />
      ) : (
        <div className="rounded-full w-full h-full bg-accent-blue flex items-center justify-center text-white font-bold" style={{ fontSize: px * 0.4 }}>
          {initials}
        </div>
      )}
      {status && (
        <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[var(--bg-primary)] ${
          status === 'online' ? 'bg-green-500' : status === 'away' ? 'bg-yellow-500' : 'bg-gray-500'
        }`} />
      )}
      {isPremium && (
        <Sparkles className="absolute -top-1 -right-1 text-gold" size={18} />
      )}
    </div>
  )
}

import { useState } from 'react'
import { Globe, Users, UsersRound, Lock } from 'lucide-react'
import { clsx } from 'clsx'
import { Audience } from '../../types'

interface AudienceSelectorProps {
  value: Audience
  onChange: (value: Audience) => void
}

const options: { key: Audience; icon: typeof Globe; label: string }[] = [
  { key: 'public', icon: Globe, label: 'Public' },
  { key: 'followers', icon: Users, label: 'Abonnés' },
  { key: 'community', icon: UsersRound, label: 'Communauté' },
  { key: 'private', icon: Lock, label: 'Privé' },
]

export function AudienceSelector({ value, onChange }: AudienceSelectorProps) {
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.key === value) || options[0]
  const Icon = current.icon

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary px-2 py-1 rounded-md bg-primary-dark transition-colors"
      >
        <Icon size={12} />
        {current.label}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-20 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-1 shadow-xl min-w-[140px]">
            {options.map((opt) => {
              const OptIcon = opt.icon
              return (
                <button
                  key={opt.key}
                  onClick={() => { onChange(opt.key); setOpen(false) }}
                  className={clsx(
                    'flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm transition-colors',
                    opt.key === value ? 'bg-accent-red/10 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'
                  )}
                >
                  <OptIcon size={14} />
                  {opt.label}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

import { Calendar, Clock, Sparkles } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

interface SchedulePickerProps {
  value: string
  onChange: (value: string) => void
}

export function SchedulePicker({ value, onChange }: SchedulePickerProps) {
  const user = useAuthStore((state) => state.user)
  const isPremium = user?.is_premium ?? false

  if (!isPremium) {
    return (
      <div className="mt-3 p-3 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center gap-2 text-text-secondary">
          <Sparkles size={14} className="text-yellow-400" />
          <span className="text-xs">
            La planification est disponible avec{' '}
            <span className="text-yellow-400 font-medium">NEXUS Premium</span>
          </span>
        </div>
      </div>
    )
  }

  const now = new Date()
  const minDateTime = now.toISOString().slice(0, 16)

  return (
    <div className="mt-3 p-3 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)]">
      <p className="text-xs text-text-secondary font-medium uppercase tracking-wider mb-2 flex items-center gap-1">
        <Calendar size={12} /> Planifier la publication
      </p>
      <div className="flex items-center gap-2">
        <Clock size={14} className="text-text-secondary shrink-0" />
        <input
          type="datetime-local"
          value={value ? value.slice(0, 16) : ''}
          min={minDateTime}
          onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : '')}
          className="flex-1 bg-secondary-dark text-sm text-text-primary px-3 py-1.5 rounded-md focus:outline-none border border-[rgba(255,255,255,0.06)] [color-scheme:dark]"
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Effacer
          </button>
        )}
      </div>
    </div>
  )
}

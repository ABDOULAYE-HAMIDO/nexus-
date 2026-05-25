import { useState } from 'react'
import { useLiveStreams } from '../hooks/useLive'
import { LiveCard } from '../components/LiveCard'
import { Radio, Plus, Monitor } from 'lucide-react'
import { LiveStatus, LiveStream } from '../types'
import { clsx } from 'clsx'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

const filters: { label: string; value: LiveStatus | 'all' }[] = [
  { label: 'Tous', value: 'all' },
  { label: 'En direct', value: 'live' },
  { label: 'À venir', value: 'pending' },
  { label: 'Replays', value: 'ended' },
]

export default function LivePage() {
  const { data: streams, isLoading } = useLiveStreams()
  const [activeFilter, setActiveFilter] = useState<LiveStatus | 'all'>('all')
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  const filtered = (Array.isArray(streams) ? streams : []).filter((s: LiveStream) =>
    activeFilter === 'all' ? true : s.status === activeFilter
  )

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Radio size={24} className="text-accent-red" />
          <h1 className="text-2xl font-display font-bold text-text-primary">En direct</h1>
        </div>
        {user && (
          <button
            onClick={() => navigate('/live/start')}
            className="flex items-center gap-2 px-4 py-2 bg-accent-red text-white rounded-lg text-sm font-medium hover:bg-[#d63a52] transition-colors"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Lancer un live</span>
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setActiveFilter(f.value)}
            className={clsx(
              'px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors',
              activeFilter === f.value
                ? 'bg-accent-red/10 text-accent-red'
                : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <Monitor size={48} className="mx-auto text-text-secondary mb-4" />
          <p className="text-text-secondary">
            {activeFilter === 'all'
              ? 'Aucun live en cours'
              : activeFilter === 'live'
              ? 'Aucun live en direct'
              : activeFilter === 'pending'
              ? 'Aucun live à venir'
              : 'Aucun replay disponible'}
          </p>
          <p className="text-sm text-text-secondary mt-1">
            {activeFilter === 'all' && 'Les lives apparaîtront ici quand quelqu\'un streamera'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((stream: LiveStream) => (
            <LiveCard key={stream.id} stream={stream} />
          ))}
        </div>
      )}
    </div>
  )
}

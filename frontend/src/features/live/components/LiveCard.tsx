import { Link } from 'react-router-dom'
import { Avatar } from '@/components/shared/Avatar'
import { Badge } from '@/components/shared/Badge'
import { Eye, Play } from 'lucide-react'
import { LiveStream } from '../types'

interface LiveCardProps {
  stream: LiveStream
}

export function LiveCard({ stream }: LiveCardProps) {
  return (
    <Link
      to={`/live/${stream.id}`}
      className="block bg-secondary-dark rounded-xl overflow-hidden border border-[rgba(255,255,255,0.08)] hover:border-accent-red/30 transition-colors"
    >
      <div className="relative aspect-video bg-gradient-to-br from-accent-red/30 to-accent-blue/20 flex items-center justify-center">
        {stream.status === 'live' && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
            EN DIRECT
          </span>
        )}
        {stream.status === 'ended' && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-primary-dark text-text-secondary text-xs rounded">
            Replay
          </span>
        )}
        <Play size={32} className="text-white/70" />
      </div>
      <div className="p-3">
        <h3 className="font-medium text-text-primary text-sm truncate">{stream.title}</h3>
        <div className="flex items-center gap-2 mt-2">
          <Avatar src={stream.streamer_avatar} username={stream.streamer_username} size="sm" />
          <span className="text-xs text-text-secondary truncate">{stream.streamer_display_name || stream.streamer_username}</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Badge variant={stream.status === 'live' ? 'primary' : 'secondary'} size="sm">
            {stream.status === 'live' ? 'En direct' : stream.status === 'ended' ? 'Terminé' : 'À venir'}
          </Badge>
          {stream.audience === 'FOLLOWERS' && <span className="text-[10px] text-text-secondary">Abonnés</span>}
          {stream.audience === 'PRIVATE' && <span className="text-[10px] text-text-secondary">Privé</span>}
          <span className="flex items-center gap-1 text-xs text-text-secondary">
            <Eye size={12} />
            {stream.viewer_count}
          </span>
        </div>
      </div>
    </Link>
  )
}

import { Link } from 'react-router-dom'
import { Avatar } from '@/components/shared/Avatar'
import { Badge } from '@/components/shared/Badge'
import { Users } from 'lucide-react'
import { Community } from '../types'

interface CommunityCardProps {
  community: Community
}

export function CommunityCard({ community }: CommunityCardProps) {
  return (
    <Link
      to={`/communities/${community.slug}`}
      className="block bg-secondary-dark rounded-xl p-4 border border-[rgba(255,255,255,0.08)] hover:border-accent-red/30 transition-colors"
    >
      <div className="flex items-center gap-3">
        <Avatar src={community.avatar} username={community.name} size="lg" />
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-text-primary truncate">{community.name}</h3>
          <p className="text-sm text-text-secondary truncate mt-0.5">{community.description_short}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge variant="secondary" size="sm">{community.community_type}</Badge>
            <span className="flex items-center gap-1 text-xs text-text-secondary">
              <Users size={12} />
              {community.members_count}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

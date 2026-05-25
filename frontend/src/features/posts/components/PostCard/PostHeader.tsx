import { Link } from 'react-router-dom'
import { MoreHorizontal } from 'lucide-react'
import { Avatar } from '@/components/shared/Avatar'
import { Badge } from '@/components/shared/Badge'
import { TimeAgo } from '@/components/shared/TimeAgo'
import { User } from '@/types/global.types'

interface PostHeaderProps {
  author: User
  createdAt: string
  audience?: string
}

export function PostHeader({ author, createdAt, audience }: PostHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Link to={`/profile/${author.username}`}>
          <Avatar src={author.avatar_url} username={author.username} isPremium={author.is_premium} />
        </Link>
        <div>
          <Link to={`/profile/${author.username}`} className="font-medium text-text-primary hover:text-accent-red transition-colors">
            {author.display_name || author.username}
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <TimeAgo date={createdAt} />
            {audience && audience !== 'public' && (
              <Badge variant="secondary" size="sm">{audience}</Badge>
            )}
          </div>
        </div>
      </div>
      <button className="p-1.5 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors">
        <MoreHorizontal size={18} />
      </button>
    </div>
  )
}

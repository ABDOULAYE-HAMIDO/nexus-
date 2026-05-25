import { MessageCircle, Share2, Bookmark, Repeat2 } from 'lucide-react'
import { clsx } from 'clsx'
import { ReactionButton } from './ReactionButton'
import { ReactionType } from '../../types'

interface PostActionsProps {
  reactionType: ReactionType | null
  isSaved: boolean
  reactionsCount: number
  commentsCount: number
  repostsCount: number
  onReaction: (type: ReactionType) => void
  onRemoveReaction: () => void
  onComment: () => void
  onRepost: () => void
  onSave: () => void
  onShare: () => void
}

export function PostActions({
  reactionType, isSaved, reactionsCount, commentsCount, repostsCount,
  onReaction, onRemoveReaction, onComment, onRepost, onSave, onShare,
}: PostActionsProps) {
  return (
    <div className="flex items-center justify-between mt-3 pt-3 border-t border-[rgba(255,255,255,0.08)]">
      <div className="flex items-center gap-4">
        <ReactionButton
          reactionType={reactionType}
          reactionsCount={reactionsCount}
          onReaction={onReaction}
          onRemoveReaction={onRemoveReaction}
        />
        <button
          aria-label="Commenter"
          onClick={onComment}
          className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent-blue transition-colors"
        >
          <MessageCircle size={16} />
          {commentsCount > 0 && <span>{commentsCount}</span>}
        </button>
        <button
          aria-label="Repartager"
          onClick={onRepost}
          className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent-blue transition-colors"
        >
          <Repeat2 size={16} />
          {repostsCount > 0 && <span>{repostsCount}</span>}
        </button>
        <button
          aria-label="Partager"
          onClick={onShare}
          className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent-blue transition-colors"
        >
          <Share2 size={16} />
        </button>
      </div>
      <button
        aria-label={isSaved ? 'Retirer des sauvegardes' : 'Sauvegarder'}
        onClick={onSave}
        className={clsx(
          'transition-colors',
          isSaved ? 'text-yellow-400' : 'text-text-secondary hover:text-yellow-400'
        )}
      >
        <Bookmark size={16} />
      </button>
    </div>
  )
}

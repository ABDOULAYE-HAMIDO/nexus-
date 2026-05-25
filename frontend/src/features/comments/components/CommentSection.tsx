import { clsx } from 'clsx'
import { Comment, CommentSort } from '../types'
import { CommentList } from './CommentList'
import { CommentComposer } from './CommentComposer'

interface CommentSectionProps {
  postId: number
  comments: Comment[]
  totalCount: number
  onAddComment: (content: string, image?: File | null) => void
  onLikeComment: (commentId: number) => void
  onDeleteComment: (commentId: number) => void
  onReplyToComment: (commentId: number, content: string, image?: File | null) => void
  onUpdateComment?: (commentId: number, content: string) => void
  sort: CommentSort
  onSortChange: (sort: CommentSort) => void
  onLoadMore: () => void
  hasMore: boolean
}

const sortOptions: { key: CommentSort; label: string }[] = [
  { key: 'relevant', label: 'Pertinents' },
  { key: 'recent', label: 'Récents' },
  { key: 'likes', label: 'Populaires' },
]

export function CommentSection({ postId, comments, totalCount, onAddComment, onLikeComment, onDeleteComment, onReplyToComment, onUpdateComment, sort, onSortChange, onLoadMore, hasMore }: CommentSectionProps) {
  return (
    <div className="mt-3 pt-3 border-t border-[rgba(255,255,255,0.08)]">
      <CommentComposer postId={postId} onSubmit={onAddComment} />

      {totalCount > 0 && (
        <div className="flex items-center gap-1 mt-3 mb-1">
          {sortOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => onSortChange(opt.key)}
              className={clsx(
                'px-3 py-1 text-xs rounded-full transition-colors',
                sort === opt.key ? 'bg-accent-red/10 text-accent-red' : 'text-text-secondary hover:text-text-primary'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      <CommentList
        comments={comments}
        postId={postId}
        onLike={onLikeComment}
        onDelete={onDeleteComment}
        onReply={onReplyToComment}
        onUpdate={onUpdateComment}
      />

      {hasMore && comments.length < totalCount && (
        <button onClick={onLoadMore} className="text-xs text-accent-blue hover:text-accent-red transition-colors mt-2">
          Voir les {totalCount - comments.length} commentaires restants
        </button>
      )}
    </div>
  )
}

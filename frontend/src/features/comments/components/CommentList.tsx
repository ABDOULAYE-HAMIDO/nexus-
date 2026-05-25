import { Comment } from '../types'
import { CommentItem } from './CommentItem'

interface CommentListProps {
  comments: Comment[]
  postId: number
  onLike: (commentId: number) => void
  onDelete: (commentId: number) => void
  onReply: (commentId: number, content: string, image?: File | null) => void
  onUpdate?: (commentId: number, content: string) => void
}

export function CommentList({ comments, postId, onLike, onDelete, onReply, onUpdate }: CommentListProps) {
  if (comments.length === 0) return null

  return (
    <div className="mt-2">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          postId={postId}
          onLike={() => onLike(comment.id)}
          onDelete={() => onDelete(comment.id)}
          onReply={(content, image) => onReply(comment.id, content, image)}
          onUpdate={onUpdate ? (content) => onUpdate(comment.id, content) : undefined}
        />
      ))}
    </div>
  )
}

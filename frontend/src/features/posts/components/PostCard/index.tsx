import { Post, ReactionType } from '../../types'
import { PostHeader } from './PostHeader'
import { PostBody } from './PostBody'
import { PostActions } from './PostActions'

interface PostCardProps {
  post: Post
  onReaction?: (type: ReactionType) => void
  onRemoveReaction?: () => void
  onComment?: () => void
  onRepost?: () => void
  onSave?: () => void
  onShare?: () => void
}

export function PostCard({
  post,
  onReaction = () => {},
  onRemoveReaction = () => {},
  onComment = () => {},
  onRepost = () => {},
  onSave = () => {},
  onShare = () => {},
}: PostCardProps) {
  return (
    <article className="bg-secondary-dark rounded-xl p-4 border border-[rgba(255,255,255,0.08)]">
      <PostHeader author={post.author} createdAt={post.created_at} audience={post.audience} />
      <PostBody content={post.content} media={post.media} isHtml={post.post_type === 'article'} />
      <PostActions
        reactionType={post.reaction_type}
        isSaved={post.saved_by_me}
        reactionsCount={post.reactions_count}
        commentsCount={post.comments_count}
        repostsCount={post.reposts_count}
        onReaction={onReaction}
        onRemoveReaction={onRemoveReaction}
        onComment={onComment}
        onRepost={onRepost}
        onSave={onSave}
        onShare={onShare}
      />
    </article>
  )
}

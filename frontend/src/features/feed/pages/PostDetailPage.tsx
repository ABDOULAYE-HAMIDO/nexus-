import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { postService } from '@/features/posts/services/postService'
import { PostCard } from '@/features/posts/components/PostCard'
import { useComments, useCreateComment, useDeleteComment, useLikeComment, useUpdateComment } from '@/features/comments/hooks/useComments'
import { CommentSection } from '@/features/comments/components/CommentSection'
import { PageLoading } from '@/components/ui/PageLoading'
import { ErrorState } from '@/components/ui/ErrorState'

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>()
  const postId = Number(id)

  const { data: post, isLoading, isError, refetch } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => postService.getPost(postId),
    enabled: !!postId,
  })

  const { data: commentsData, rootComments, sort, changeSort, loadMore } = useComments(postId)
  const createComment = useCreateComment(postId)
  const deleteComment = useDeleteComment(postId)
  const likeComment = useLikeComment(postId)
  const updateComment = useUpdateComment(postId)

  if (isLoading) return <PageLoading />
  if (isError) return <ErrorState title="Publication introuvable" message="Cette publication n'existe pas ou a été supprimée." onRetry={() => refetch()} />
  if (!post) return <ErrorState title="Publication introuvable" message="Cette publication n'existe pas ou a été supprimée." />

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors">
        <ArrowLeft size={16} /> Retour au fil d'actualité
      </Link>
      <PostCard
        post={post}
        onReaction={(type) => postService.reactToPost(post.id, type)}
        onRemoveReaction={() => postService.removeReaction(post.id)}
        onRepost={() => postService.repost(post.id)}
        onSave={() => postService.savePost(post.id)}
      />
      <CommentSection
        postId={postId}
        comments={rootComments}
        totalCount={commentsData?.count ?? 0}
        onAddComment={(content, image) => createComment.mutate({ content, image })}
        onLikeComment={(commentId) => likeComment.mutate(commentId)}
        onDeleteComment={(commentId) => deleteComment.mutate(commentId)}
        onReplyToComment={(commentId, content, image) => createComment.mutate({ content, image, parent: commentId })}
        onUpdateComment={(commentId, content) => updateComment.mutate({ commentId, content })}
        sort={sort}
        onSortChange={changeSort}
        onLoadMore={loadMore}
        hasMore={!!commentsData?.next}
      />
    </div>
  )
}

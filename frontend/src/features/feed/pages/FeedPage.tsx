import { useState, useCallback } from 'react'
import { Loader2, PenLine } from 'lucide-react'
import { PostComposerModal, PostComposerTrigger } from '@/features/posts/components/PostComposer'
import { PostCard } from '@/features/posts/components/PostCard'
import { useFeed } from '@/features/posts/hooks/useFeed'
import { useCreatePost } from '@/features/posts/hooks/useCreatePost'
import { usePostStore } from '@/features/posts/store/postStore'
import { postService } from '@/features/posts/services/postService'
import { FloatingActionButton } from '@/components/shared/FloatingActionButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { PageLoading } from '@/components/ui/PageLoading'
import { CreatePostPayload, ReactionType } from '@/features/posts/types'
import { useQueryClient } from '@tanstack/react-query'

export default function FeedPage() {
  const [composerOpen, setComposerOpen] = useState(false)
  const { posts, hasMore } = usePostStore()
  const { fetchNextPage, isFetchingNextPage, isLoading, isError, refetch } = useFeed()
  const createPost = useCreatePost()
  const queryClient = useQueryClient()

  const handleCreatePost = (payload: CreatePostPayload) => {
    createPost.mutate(payload, {
      onSuccess: () => { setComposerOpen(false) },
    })
  }

  const handleReaction = useCallback(async (postId: number, type: ReactionType) => {
    await postService.reactToPost(postId, type)
    queryClient.invalidateQueries({ queryKey: ['post', postId] })
  }, [queryClient])

  const handleRemoveReaction = useCallback(async (postId: number) => {
    await postService.removeReaction(postId)
    queryClient.invalidateQueries({ queryKey: ['post', postId] })
  }, [queryClient])

  const handleSave = useCallback(async (postId: number, saved: boolean) => {
    if (saved) {
      await postService.unsavePost(postId)
    } else {
      await postService.savePost(postId)
    }
    queryClient.invalidateQueries({ queryKey: ['post', postId] })
  }, [queryClient])

  if (isLoading && posts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <PageLoading />
      </div>
    )
  }

  if (isError && posts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <ErrorState
          title="Erreur de chargement"
          message="Impossible de charger le fil d'actualité. Vérifiez votre connexion."
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4 relative min-h-screen">
      <PostComposerTrigger onOpen={() => setComposerOpen(true)} />
      <PostComposerModal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        onSubmit={handleCreatePost}
      />
      {posts.length === 0 ? (
        <EmptyState
          icon={PenLine}
          title="Bienvenue sur NEXUS"
          description="Suivez des personnes et rejoignez des communautés pour personnaliser votre fil d'actualité."
          actionLabel="Explorer"
          onAction={() => window.location.href = '/explore'}
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onReaction={(type) => handleReaction(post.id, type)}
              onRemoveReaction={() => handleRemoveReaction(post.id)}
              onRepost={() => postService.repost(post.id)}
              onSave={() => handleSave(post.id, post.saved_by_me)}
            />
          ))}
        </div>
      )}
      {hasMore && (
        <div className="flex justify-center py-4">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="flex items-center gap-2 text-sm text-accent-red hover:text-[#d63a52] font-medium"
          >
            {isFetchingNextPage ? (
              <><Loader2 size={14} className="animate-spin" /> Chargement...</>
            ) : 'Voir plus'}
          </button>
        </div>
      )}
      <FloatingActionButton onClick={() => setComposerOpen(true)} />
    </div>
  )
}

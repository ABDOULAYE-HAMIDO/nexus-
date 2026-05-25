import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { commentService } from '../services/commentService'
import { Comment, CreateCommentPayload, CommentSort } from '../types'

function buildTree(comments: Comment[]): Comment[] {
  const map = new Map<number, Comment>()
  const roots: Comment[] = []

  for (const c of comments) {
    map.set(c.id, { ...c, replies: [] })
  }

  for (const c of comments) {
    if (c.parent && map.has(c.parent)) {
      map.get(c.parent)!.replies!.push(map.get(c.id)!)
    } else {
      roots.push(map.get(c.id)!)
    }
  }

  return roots
}

export function useComments(postId: number) {
  const [sort, setSort] = useState<CommentSort>('relevant')
  const [page, setPage] = useState(1)

  const query = useQuery({
    queryKey: ['comments', postId, sort, page],
    queryFn: () => commentService.getComments(postId, page, sort),
    enabled: !!postId,
  })

  const rootComments = useMemo(() => {
    if (!query.data?.results) return []
    return buildTree(query.data.results)
  }, [query.data])

  const loadMore = () => {
    setPage((p) => p + 1)
  }

  const changeSort = (newSort: CommentSort) => {
    setSort(newSort)
    setPage(1)
  }

  return { ...query, rootComments, sort, changeSort, page, loadMore }
}

export function useCreateComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCommentPayload) => commentService.createComment(postId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })
}

export function useUpdateComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ commentId, content }: { commentId: number; content: string }) =>
      commentService.updateComment(commentId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })
}

export function useDeleteComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (commentId: number) => commentService.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })
}

export function useLikeComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (commentId: number) => commentService.likeComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })
}

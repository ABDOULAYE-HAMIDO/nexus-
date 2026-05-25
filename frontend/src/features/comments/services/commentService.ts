import apiClient from '@/services/apiClient'
import { Comment, CreateCommentPayload, CommentSort } from '../types'

export const commentService = {
  getComments: async (postId: number, page = 1, sort: CommentSort = 'relevant') => {
    const params: Record<string, unknown> = { page }
    if (sort === 'recent') params.ordering = 'created_at'
    else if (sort === 'likes') params.ordering = '-likes_count'
    else params.ordering = '-created_at'
    const { data } = await apiClient.get(`/comments/post/${postId}/`, { params })
    return data
  },

  createComment: async (postId: number, payload: CreateCommentPayload) => {
    const formData = new FormData()
    formData.append('content', payload.content)
    if (payload.parent) formData.append('parent', String(payload.parent))
    if (payload.image) formData.append('image', payload.image)
    const { data } = await apiClient.post<Comment>(`/comments/post/${postId}/`, formData, {
      headers: payload.image ? { 'Content-Type': 'multipart/form-data' } : {},
    })
    return data
  },

  updateComment: async (commentId: number, content: string) => {
    const { data } = await apiClient.patch<Comment>(`/comments/${commentId}/`, { content })
    return data
  },

  deleteComment: async (commentId: number) => {
    await apiClient.delete(`/comments/${commentId}/`)
  },

  likeComment: async (commentId: number) => {
    const { data } = await apiClient.post(`/comments/${commentId}/like/`)
    return data
  },

  unlikeComment: async (commentId: number) => {
    await apiClient.delete(`/comments/${commentId}/like/`)
  },
}

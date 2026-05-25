import apiClient from '@/services/apiClient'
import { Post, CreatePostPayload, ReactionType } from '../types'
import { User } from '@/types/global.types'

export const postService = {
  getChronologicalFeed: async (page = 1) => {
    const { data } = await apiClient.get('/feed/following/', { params: { page } })
    return data
  },

  getPersonalizedFeed: async (page = 1) => {
    const { data } = await apiClient.get('/feed/personalized/', { params: { page } })
    return data
  },

  getExploreFeed: async (page = 1) => {
    const { data } = await apiClient.get('/feed/explore/', { params: { page } })
    return data
  },

  getPost: async (id: number) => {
    const { data } = await apiClient.get<Post>(`/posts/${id}/`)
    return data
  },

  getPostsByType: async (postType: string, page = 1) => {
    const { data } = await apiClient.get('/posts/', { params: { type: postType, page } })
    return data
  },

  createPost: async (payload: CreatePostPayload) => {
    const { data } = await apiClient.post<Post>('/posts/', payload)
    return data
  },

  updatePost: async (id: number, payload: Partial<CreatePostPayload>) => {
    const { data } = await apiClient.patch<Post>(`/posts/${id}/`, payload)
    return data
  },

  deletePost: async (id: number) => {
    await apiClient.delete(`/posts/${id}/`)
  },

  reactToPost: async (postId: number, reactionType: ReactionType) => {
    const { data } = await apiClient.post(`/posts/${postId}/react/`, { reaction_type: reactionType })
    return data
  },

  updateReaction: async (postId: number, reactionType: ReactionType) => {
    const { data } = await apiClient.patch(`/posts/${postId}/react/update/`, { reaction_type: reactionType })
    return data
  },

  removeReaction: async (postId: number) => {
    await apiClient.delete(`/posts/${postId}/react/`)
  },

  savePost: async (postId: number) => {
    await apiClient.post(`/posts/${postId}/save/`)
  },

  unsavePost: async (postId: number) => {
    await apiClient.delete(`/posts/${postId}/save/`)
  },

  repost: async (postId: number, content = '') => {
    const { data } = await apiClient.post(`/posts/${postId}/repost/`, { content })
    return data
  },

  schedulePost: async (postId: number, scheduledAt: string) => {
    const { data } = await apiClient.post(`/posts/${postId}/schedule/`, { scheduled_at: scheduledAt })
    return data
  },

  pinPost: async (postId: number) => {
    await apiClient.post(`/posts/${postId}/pin/`)
  },

  unpinPost: async (postId: number) => {
    await apiClient.post(`/posts/${postId}/unpin/`)
  },

  archivePost: async (postId: number) => {
    await apiClient.post(`/posts/${postId}/archive/`)
  },

  unarchivePost: async (postId: number) => {
    await apiClient.post(`/posts/${postId}/unarchive/`)
  },

  autocompleteUsers: async (query: string): Promise<User[]> => {
    if (query.length < 1) return []
    const { data } = await apiClient.get('/auth/users/autocomplete/', { params: { q: query } })
    return data
  },

  autocompleteTags: async (query: string): Promise<string[]> => {
    if (query.length < 1) return []
    const { data } = await apiClient.get('/posts/tags/autocomplete/', { params: { q: query } })
    return data
  },

  uploadMedia: async (file: File, mediaType: 'image' | 'video' | 'audio' | 'document') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('media_type', mediaType)
    const { data } = await apiClient.post('/media/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}

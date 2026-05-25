import apiClient from '@/services/apiClient'
import type { RecommendationResult, RecommendedUser } from '../types'
import type { Post } from '@/features/posts/types'

export const aiService = {
  getRecommendedUsers: async () => {
    const { data } = await apiClient.get<RecommendationResult<RecommendedUser>>('/ai/recommendations/users/')
    return data
  },

  getRecommendedPosts: async () => {
    const { data } = await apiClient.get<RecommendationResult<Post>>('/ai/recommendations/posts/')
    return data
  },
}

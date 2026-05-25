import { useQuery } from '@tanstack/react-query'
import { aiService } from '../services/aiService'

export function useRecommendedUsers() {
  return useQuery({
    queryKey: ['recommended-users'],
    queryFn: () => aiService.getRecommendedUsers(),
    staleTime: 1000 * 60 * 30,
  })
}

export function useRecommendedPosts() {
  return useQuery({
    queryKey: ['recommended-posts'],
    queryFn: () => aiService.getRecommendedPosts(),
    staleTime: 1000 * 60 * 15,
  })
}

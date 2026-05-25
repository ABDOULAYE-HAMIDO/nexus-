import apiClient from '@/services/apiClient'
import { SearchFilters } from '../types'

export const searchService = {
  search: async (query: string, filters?: SearchFilters, page = 1) => {
    const params: Record<string, unknown> = { q: query, type: filters?.category || 'all', page }
    if (filters?.sort_by) params.sort = filters.sort_by
    if (filters?.date_from) params.date_from = filters.date_from
    if (filters?.date_to) params.date_to = filters.date_to
    if (filters?.location) params.location = filters.location
    if (filters?.tags?.length) params.tags = filters.tags.join(',')
    if (filters?.domain) params.domain = filters.domain
    if (filters?.content_type) params.content_type = filters.content_type
    if (filters?.language) params.language = filters.language
    const { data } = await apiClient.get('/search/', { params })
    return data
  },

  getSuggestions: async (query: string) => {
    const { data } = await apiClient.get<string[]>('/search/suggestions/', { params: { q: query } })
    return data
  },

  getTrending: async () => {
    const { data } = await apiClient.get('/search/trending/')
    return data
  },
}

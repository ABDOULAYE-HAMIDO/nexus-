import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchService } from '../services/searchService'
import { SearchCategory, SearchFilters, SearchResults } from '../types'

export function useSearch() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<SearchCategory>('all')
  const [advancedFilters, setAdvancedFilters] = useState<Omit<SearchFilters, 'category'>>({})

  const filters: SearchFilters = { category, ...advancedFilters }

  const searchQuery = useQuery({
    queryKey: ['search', query, category, advancedFilters],
    queryFn: () => searchService.search(query, filters),
    enabled: query.length >= 2,
  })

  const results: SearchResults | null = searchQuery.data
    ? {
        users: searchQuery.data.users || [],
        posts: searchQuery.data.posts || [],
        communities: searchQuery.data.communities || [],
        opportunities: searchQuery.data.opportunities || [],
        tags: searchQuery.data.tags || [],
        events: searchQuery.data.events || [],
        total_count: searchQuery.data.total_count || 0,
        page: searchQuery.data.page || 1,
        page_size: searchQuery.data.page_size || 20,
      }
    : null

  return {
    query,
    setQuery,
    category,
    setCategory,
    advancedFilters,
    setAdvancedFilters,
    results,
    loading: searchQuery.isLoading,
  }
}

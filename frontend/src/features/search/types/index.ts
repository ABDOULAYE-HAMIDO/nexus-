import { User } from '@/types/global.types'
import { Post } from '@/features/posts/types'
import { Community } from '@/features/communities/types'

export type SearchCategory = 'all' | 'users' | 'posts' | 'communities' | 'opportunities' | 'tags' | 'events'

export interface SearchFilters {
  category: SearchCategory
  date_from?: string
  date_to?: string
  location?: string
  tags?: string[]
  sort_by?: 'relevance' | 'date' | 'popularity' | 'activity'
  domain?: string
  content_type?: string
  language?: string
}

export interface HistoryItem {
  text: string
  timestamp: number
}

export interface TrendingTag {
  tag: string
  count: number
}

export interface SearchSuggestion {
  text: string
  type?: 'history' | 'suggestion'
}

export interface SearchResults {
  users: User[]
  posts: Post[]
  communities: Community[]
  opportunities: unknown[]
  tags?: { tag: string; count: number }[]
  events?: {
    id: number
    name: string
    description: string
    scheduled_at: string | null
    status: string
    max_participants: number
    host_name: string
    host_avatar: string
    created_at: string
  }[]
  total_count: number
  page: number
  page_size: number
}

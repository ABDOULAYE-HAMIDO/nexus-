import { User, MediaFile } from '@/types/global.types'

export type PostType = 'short' | 'article' | 'question' | 'debate' | 'link' | 'photo' | 'video' | 'document' | 'poll' | 'event'

export type Audience = 'public' | 'followers' | 'community' | 'private'

export type PostStatus = 'draft' | 'published' | 'scheduled' | 'archived' | 'under_review' | 'deleted'

export type ReactionType = 'like' | 'brilliant' | 'inspiring' | 'question' | 'support' | 'challenge'

export interface Post {
  id: number
  author: User
  content: string
  language?: string
  media: MediaFile[]
  audience: Audience
  post_type: PostType
  status: PostStatus
  tags: string[]
  domains: string[]
  link_url: string
  link_preview: Record<string, string>
  event_data: Record<string, unknown>
  debate_positions: { pour: string; contre: string } | null
  location: { name: string; lat?: number; lng?: number; address?: string } | null
  mentioned_users: number[]
  community: number | null
  parent_post: number | null
  is_pinned: boolean
  is_archived: boolean
  scheduled_at: string | null
  published_at: string | null
  reactions_count: number
  comments_count: number
  reposts_count: number
  saves_count: number
  views_count: number
  reaction_type: ReactionType | null
  saved_by_me: boolean
  created_at: string
  updated_at: string
}

export interface CreatePostPayload {
  content: string
  post_type: PostType
  audience?: Audience
  tags?: string[]
  domains?: string[]
  media_ids?: number[]
  link_url?: string
  community?: number
  scheduled_at?: string
  event_data?: Record<string, unknown>
  debate_positions?: { pour: string; contre: string }
  location?: { name: string; lat?: number; lng?: number; address?: string }
  poll_options?: string[]
  mentioned_user_ids?: number[]
}

export interface Reaction {
  id: number
  user: number
  username: string
  reaction_type: ReactionType
  created_at: string
}

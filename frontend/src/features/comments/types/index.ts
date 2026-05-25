export interface Comment {
  id: number
  post: number
  author: number
  author_username: string
  author_avatar: string | null
  is_expert: boolean
  parent: number | null
  content: string
  image?: string | null
  likes_count: number
  replies_count: number
  is_liked_by_me: boolean
  created_at: string
  updated_at: string
  replies?: Comment[]
}

export interface CreateCommentPayload {
  content: string
  parent?: number | null
  image?: File | null
}

export type CommentSort = 'relevant' | 'recent' | 'likes'

export type Theme = 'dark' | 'light'

export interface User {
  id: number
  username: string
  display_name: string
  headline: string
  avatar_url: string | null
  is_premium: boolean
  is_organization: boolean
  is_staff?: boolean
  followers_count: number
  is_followed_by_me: boolean
  date_joined?: string
}

export interface MediaFile {
  id: number
  url: string
  thumbnail_url: string | null
  media_type: 'image' | 'video' | 'audio' | 'document' | 'gif'
}

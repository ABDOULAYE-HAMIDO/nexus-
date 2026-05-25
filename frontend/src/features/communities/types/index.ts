export type CommunityType = 'public' | 'restricted' | 'private' | 'official'
export type MemberRole = 'member' | 'moderator' | 'admin' | 'creator' | 'guest'
export type MemberStatus = 'active' | 'pending' | 'banned'
export type NotificationLevel = 'all' | 'important' | 'none'

export interface CommunityMember {
  id: number
  username: string
  display_name: string
  avatar_url: string | null
  role: MemberRole
  joined_at: string
}

export interface Community {
  id: number
  name: string
  slug: string
  description_short: string
  description_long: string
  banner: string | null
  avatar: string | null
  community_type: CommunityType
  domains: string[]
  members_count: number
  posts_count: number
  is_verified: boolean
  online_count?: number
  created_at: string
}

export interface CommunityDetail extends Community {
  is_member: boolean
  is_admin: boolean
  is_moderator?: boolean
  is_creator?: boolean
  created_by: number
  members: CommunityMember[]
}

export interface Membership {
  id: number
  user: number
  community: number
  role: MemberRole
  status: MemberStatus
  notification_level: NotificationLevel
  joined_at: string
}

export interface CreateCommunityPayload {
  name: string
  description_short: string
  description_long: string
  community_type: CommunityType
  domains: string[]
  avatar?: File | null
  banner?: File | null
}

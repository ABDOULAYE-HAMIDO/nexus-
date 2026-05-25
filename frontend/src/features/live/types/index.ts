export type LiveStatus = 'pending' | 'live' | 'ended'
export type LiveAudience = 'PUBLIC' | 'FOLLOWERS' | 'PRIVATE'

export interface LiveStream {
  id: number
  streamer: number
  streamer_username: string
  streamer_display_name: string
  streamer_avatar: string | null
  title: string
  description: string
  status: LiveStatus
  audience: LiveAudience
  viewer_count: number
  replay_url: string
  started_at: string | null
  ended_at: string | null
  created_at: string
}

export interface LiveChatMessage {
  id: string
  user: number
  username: string
  avatar: string | null
  content: string
  timestamp: string
  is_moderator?: boolean
}

export interface StartLivePayload {
  title: string
  description?: string
  audience: LiveAudience
}

export type VideoRoomStatus = 'waiting' | 'active' | 'ended'

export interface VideoRoom {
  id: number
  host: number
  host_username: string
  name: string
  description: string
  scheduled_at: string | null
  max_participants: number
  status: VideoRoomStatus
  participant_count: number
  created_at: string
  ended_at: string | null
}

export interface CreateVideoRoomPayload {
  name: string
  description?: string
  scheduled_at?: string
  max_participants?: number
  participant_ids?: number[]
}

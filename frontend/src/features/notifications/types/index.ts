export type NotificationType = 'reaction' | 'comment' | 'reply' | 'mention' | 'follow' | 'message' | 'community_post' | 'community_invite' | 'live_started' | 'event_reminder' | 'system' | 'premium_expires'

export interface Notification {
  id: number
  recipient: number
  actor: number
  actor_username: string
  actor_avatar: string | null
  notification_type: NotificationType
  text: string
  target_url: string | null
  is_read: boolean
  read_at: string | null
  created_at: string
}

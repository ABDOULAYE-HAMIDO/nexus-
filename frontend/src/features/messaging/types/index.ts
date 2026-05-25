export interface Participant {
  id: number
  username: string
  display_name: string
  avatar_url: string | null
  is_online?: boolean
  is_premium?: boolean
}

export interface Conversation {
  id: number
  conversation_type: 'direct' | 'group'
  participants: Participant[]
  last_message: MessageSummary | null
  unread_count: number
  name: string | null
  avatar: string | null
  created_by: number
  created_at: string
  updated_at: string
}

export interface MessageSummary {
  id: number
  content: string
  sender: number
  sender_username: string
  created_at: string
  is_read: boolean
}

export interface MessageReaction {
  id: number
  user_id: number
  username: string
  reaction: string
  created_at: string
}

export interface Message {
  id: number
  conversation: number
  sender: Participant
  message_type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'gif' | 'location' | 'system'
  content: string
  metadata: Record<string, unknown>
  reply_to: number | null
  is_ephemeral: boolean
  ephemeral_hours: number
  is_deleted: boolean
  edited_at: string | null
  is_read: boolean
  reactions: MessageReaction[]
  created_at: string
}

export interface SendMessagePayload {
  content: string
  message_type?: 'text' | 'image' | 'video' | 'audio' | 'file' | 'gif' | 'location'
  media_id?: number
  reply_to?: number
  is_ephemeral?: boolean
  ephemeral_hours?: number
}

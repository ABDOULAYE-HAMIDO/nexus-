import { clsx } from 'clsx'
import { Avatar } from '@/components/shared/Avatar'
import { TimeAgo } from '@/components/shared/TimeAgo'
import { Notification } from '../types'
import { Heart, MessageCircle, UserPlus, AtSign, Bell, Reply, Users, Radio, Calendar, Sparkles } from 'lucide-react'

interface NotificationItemProps {
  notification: Notification
  onMarkRead: (id: number) => void
}

const iconMap: Record<string, typeof Bell> = {
  reaction: Heart,
  comment: MessageCircle,
  reply: Reply,
  mention: AtSign,
  follow: UserPlus,
  message: MessageCircle,
  community_post: Users,
  community_invite: Users,
  live_started: Radio,
  event_reminder: Calendar,
  system: Bell,
  premium_expires: Sparkles,
}

export function NotificationItem({ notification, onMarkRead }: NotificationItemProps) {
  const Icon = iconMap[notification.notification_type] || Bell

  return (
    <button
      onClick={() => !notification.is_read && onMarkRead(notification.id)}
      className={clsx(
        'w-full flex items-start gap-3 p-4 text-left transition-colors hover:bg-[rgba(255,255,255,0.03)]',
        !notification.is_read && 'bg-accent-red/5'
      )}
    >
      <div className="relative shrink-0">
        <Avatar src={notification.actor_avatar} username={notification.actor_username} size="md" />
        <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-secondary-dark">
          <Icon size={12} className="text-accent-red" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary">
          <span className="font-medium">{notification.actor_username}</span>{' '}
          {notification.text}
        </p>
        <TimeAgo date={notification.created_at} className="text-xs text-text-secondary mt-1" />
      </div>
      {!notification.is_read && (
        <span className="shrink-0 w-2 h-2 rounded-full bg-accent-red mt-2" />
      )}
    </button>
  )
}

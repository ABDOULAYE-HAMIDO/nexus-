import { useCallback } from 'react'
import { useNotificationStore } from '@/store/notificationStore'
import { NotificationItem } from './NotificationItem'
import { notificationService } from '../services/notificationService'
import { Button } from '@/components/ui/Button'
import { Notification } from '../types'
import { CheckCheck } from 'lucide-react'

interface NotificationListProps {
  notifications: Notification[]
  loading?: boolean
}

export function NotificationList({ notifications, loading }: NotificationListProps) {
  const { markAsRead, markAllAsRead } = useNotificationStore()
  const unreadCount = notifications.filter((n) => !n.is_read).length

  const handleMarkRead = useCallback((id: number) => {
    markAsRead(id)
    notificationService.markAsRead(id)
  }, [markAsRead])

  const handleMarkAllRead = useCallback(() => {
    markAllAsRead()
    notificationService.markAllAsRead()
  }, [markAllAsRead])

  return (
    <div>
      {unreadCount > 0 && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-[rgba(255,255,255,0.08)]">
          <span className="text-xs text-text-secondary">{unreadCount} non lu{unreadCount > 1 ? 's' : ''}</span>
          <Button variant="ghost" size="sm" icon={<CheckCheck size={14} />} onClick={handleMarkAllRead}>
            Tout marquer
          </Button>
        </div>
      )}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-8 text-text-secondary text-sm">
          Aucune notification
        </div>
      ) : (
        notifications.map((n) => (
          <NotificationItem key={n.id} notification={n} onMarkRead={handleMarkRead} />
        ))
      )}
    </div>
  )
}

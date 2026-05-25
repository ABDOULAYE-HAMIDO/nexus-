import { NotificationList } from '../components/NotificationList'
import { useFetchNotifications } from '../hooks/useNotifications'
import { useNotificationStore } from '@/store/notificationStore'

export default function NotificationsPage() {
  const { isLoading } = useFetchNotifications()
  const notifications = useNotificationStore((state) => state.notifications)

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-display font-bold text-text-primary mb-6">Notifications</h1>
      <div className="bg-secondary-dark rounded-xl border border-[rgba(255,255,255,0.08)] overflow-hidden">
        <NotificationList notifications={notifications} loading={isLoading} />
      </div>
    </div>
  )
}

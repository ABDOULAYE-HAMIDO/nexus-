import apiClient from '@/services/apiClient'

type NotifChannelSetting = 'all' | 'in_app' | 'email' | 'push' | 'none'

interface NotificationSettings {
  reaction: NotifChannelSetting
  comment: NotifChannelSetting
  reply: NotifChannelSetting
  mention: NotifChannelSetting
  follow: NotifChannelSetting
  message: NotifChannelSetting
  community_post: NotifChannelSetting
  community_invite: NotifChannelSetting
  live_started: NotifChannelSetting
  event_reminder: NotifChannelSetting
  system: NotifChannelSetting
  premium_expires: NotifChannelSetting
  dnd_enabled: boolean
  dnd_start: string | null
  dnd_end: string | null
  email_digest: 'daily' | 'weekly' | 'never'
}

export const notificationService = {
  getNotifications: async (page = 1) => {
    const { data } = await apiClient.get('/notifications/', { params: { page } })
    return data
  },

  markAsRead: async (id: number) => {
    await apiClient.put(`/notifications/${id}/read/`)
  },

  markAllAsRead: async () => {
    await apiClient.put('/notifications/mark-read/')
  },

  getSettings: async () => {
    const { data } = await apiClient.get<NotificationSettings>('/notifications/settings/')
    return data
  },

  updateSettings: async (settings: Partial<NotificationSettings>) => {
    const { data } = await apiClient.patch<NotificationSettings>('/notifications/settings/', settings)
    return data
  },
}

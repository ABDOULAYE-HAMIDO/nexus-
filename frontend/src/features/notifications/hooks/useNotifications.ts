import { useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationService } from '../services/notificationService'
import { useNotificationStore } from '@/store/notificationStore'
import { Notification } from '../types'
import { WS_BASE_URL } from '@/utils/constants'

export function useFetchNotifications() {
  const setNotifications = useNotificationStore((state) => state.setNotifications)
  const addNotification = useNotificationStore((state) => state.addNotification)
  const queryClient = useQueryClient()
  const wsRef = useRef<WebSocket | null>(null)

  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.getNotifications(),
  })

  useEffect(() => {
    if (query.data) {
      setNotifications(query.data.results || query.data)
    }
  }, [query.data, setNotifications])

  useEffect(() => {
    const ws = new WebSocket(`${WS_BASE_URL}/ws/notifications/`)
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)
        if (data.id) {
          addNotification(data as Notification)
        } else if (data.type === 'media_ready') {
          queryClient.invalidateQueries({ queryKey: ['media'] })
        }
      } catch {
        /* message ignoré */
      }
    }
    wsRef.current = ws
    return () => ws.close()
  }, [addNotification, queryClient])

  return query
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  const markAsRead = useNotificationStore((state) => state.markAsRead)

  return useMutation({
    mutationFn: (id: number) => notificationService.markAsRead(id),
    onMutate: (id) => markAsRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead)

  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onMutate: () => markAllAsRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}

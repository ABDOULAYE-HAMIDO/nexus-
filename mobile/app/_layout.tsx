import React, { useEffect, useRef } from 'react'
import { Stack, router } from 'expo-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import { useAuthStore } from '@/store/authStore'
import apiClient from '@/services/apiClient'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 5, retry: 2 },
  },
})

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
})

async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null
  const { status: existingStatus } = await Notifications.getPermissionsAsync()
  let finalStatus = existingStatus
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync()
    finalStatus = status
  }
  if (finalStatus !== 'granted') return null
  const tokenData = await Notifications.getExpoPushTokenAsync()
  return tokenData.data
}

export default function RootLayout() {
  const { isAuthenticated } = useAuthStore()
  const notificationListener = useRef<any>()
  const responseListener = useRef<any>()

  useEffect(() => {
    if (!isAuthenticated) return
    registerForPushNotifications().then((token) => {
      if (token) {
        apiClient.patch('/profiles/me/', { expo_push_token: token }).catch(() => {})
      }
    })

    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data
      if (data?.target_type === 'post' && data?.target_id) {
        router.push(`/post/${data.target_id}`)
      } else if (data?.target_type === 'profile' && data?.target_username) {
        router.push(`/profile/${data.target_username}`)
      } else if (data?.target_type === 'message' || data?.type === 'message') {
        router.push('/messaging/')
      } else if (data?.target_type === 'community' && data?.target_id) {
        router.push(`/communities/${data.target_id}`)
      } else {
        router.push('/notifications/')
      }
    })

    return () => {
      if (notificationListener.current) Notifications.removeNotificationSubscription(notificationListener.current)
      if (responseListener.current) Notifications.removeNotificationSubscription(responseListener.current)
    }
  }, [isAuthenticated])
  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile/[username]" options={{ presentation: 'card' }} />
        <Stack.Screen name="post/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="messaging/index" options={{ presentation: 'modal' }} />
        <Stack.Screen name="messaging/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="notifications/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="search/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="opportunities/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="academy/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="academy/[slug]" options={{ presentation: 'card' }} />
        <Stack.Screen name="premium/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="live/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="live/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="live/room/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="help/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="legal/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="communities/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/edit-profile/index" options={{ presentation: 'card' }} />
      </Stack>
    </QueryClientProvider>
  )
}

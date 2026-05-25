import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface Notification {
  id: number
  type: string
  message: string
  read: boolean
  created_at: string
  actor: {
    id: number
    username: string
    display_name: string
    avatar_url: string | null
  } | null
  target_type: string | null
  target_id: number | null
}

const NOTIF_ICONS: Record<string, string> = {
  follow: 'person-outline',
  like: 'heart-outline',
  comment: 'chatbubble-outline',
  repost: 'repeat-outline',
  mention: 'at-outline',
  follow_request: 'person-add-outline',
  community_invite: 'people-outline',
  event_reminder: 'calendar-outline',
  message: 'mail-outline',
  system: 'notifications-outline',
}

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/notifications/', { params: { page_size: 50 } })
      setNotifications(data.results || data)
    } catch {
      setNotifications([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchNotifications() }, [fetchNotifications])

  const markAsRead = async (id: number) => {
    try {
      await apiClient.patch(`/notifications/${id}/`, { read: true })
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    } catch {}
  }

  const handlePress = (item: Notification) => {
    if (!item.read) markAsRead(item.id)
    if (item.target_type === 'post' && item.target_id) router.push(`/post/${item.target_id}`)
    else if (item.target_type === 'profile' && item.actor?.username) router.push(`/profile/${item.actor.username}`)
    else if (item.target_type === 'message') router.push('/messaging/')
  }

  const renderNotification = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      style={[styles.notifCard, !item.read && styles.notifUnread]}
      onPress={() => handlePress(item)}
    >
      <View style={styles.notifIcon}>
        <AppIcon name={NOTIF_ICONS[item.type] || 'notifications-outline'} size={20} color="#FFFFFF" />
      </View>
      <View style={styles.notifContent}>
        <Text style={styles.notifMessage}>{item.message}</Text>
        <Text style={styles.notifTime}>
          {new Date(item.created_at).toLocaleDateString('fr-FR', {
            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
          })}
        </Text>
      </View>
      {!item.read && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  )

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
      </View>
      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchNotifications() }} tintColor="#E94560" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppIcon name="notifications-outline" size={48} color="#FFFFFF" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>Aucune notification</Text>
            <Text style={styles.emptySubtext}>Vous serez notifié des nouvelles activités ici</Text>
          </View>
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: {
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  list: { padding: 16 },
  notifCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#16213E', borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  notifUnread: {
    borderColor: 'rgba(233,69,96,0.3)', backgroundColor: 'rgba(233,69,96,0.05)',
  },
  notifIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(233,69,96,0.15)',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  notifIconText: { fontSize: 18 },
  notifContent: { flex: 1 },
  notifMessage: { color: '#D1D5DB', fontSize: 14, lineHeight: 19 },
  notifTime: { color: '#6B7280', fontSize: 11, marginTop: 4 },
  unreadDot: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: '#E94560',
    marginLeft: 8,
  },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

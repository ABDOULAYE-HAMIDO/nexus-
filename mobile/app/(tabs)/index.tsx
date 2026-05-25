import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface Post {
  id: number
  post_type: string
  content: string
  created_at: string
  author: {
    id: number
    username: string
    display_name: string
    avatar_url: string | null
  }
  reactions_count: number
  comments_count: number
}

export default function FeedScreen() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [unreadNotifs, setUnreadNotifs] = useState(0)
  const [unreadMessages, setUnreadMessages] = useState(0)

  const fetchFeed = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/feed/')
      setPosts(data.results || data)
    } catch {
      setPosts([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  const fetchUnreadCount = useCallback(async () => {
    try {
      const [notifRes, msgRes] = await Promise.all([
        apiClient.get('/notifications/', { params: { read: false, page_size: 1 } }),
        apiClient.get('/messages/conversations/', { params: { page_size: 1 } }).catch(() => null),
      ])
      const nCount = notifRes.data.count ?? (Array.isArray(notifRes.data) ? notifRes.data.length : 0)
      setUnreadNotifs(nCount)
      if (msgRes?.data) {
        const convs = msgRes.data.results || msgRes.data
        const unread = Array.isArray(convs) ? convs.filter((c: any) => c.unread_count > 0).length : 0
        setUnreadMessages(unread)
      }
    } catch {}
  }, [])

  useEffect(() => {
    fetchFeed()
    fetchUnreadCount()
  }, [fetchFeed, fetchUnreadCount])

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity style={styles.postCard} onPress={() => router.push(`/post/${item.id}`)}>
      <View style={styles.postHeader}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {item.author.display_name?.charAt(0) || item.author.username?.charAt(0) || '?'}
          </Text>
        </View>
        <View style={styles.postHeaderText}>
          <Text style={styles.authorName}>{item.author.display_name || item.author.username}</Text>
          <Text style={styles.authorUsername}>@{item.author.username}</Text>
        </View>
      </View>
      <Text style={styles.postContent} numberOfLines={5}>
        {item.content}
      </Text>
      <View style={styles.postFooter}>
        <View style={styles.footerItem}>
          <AppIcon name="heart-outline" size={16} color="#6B7280" />
          <Text style={styles.footerCount}>{item.reactions_count}</Text>
        </View>
        <View style={styles.footerItem}>
          <AppIcon name="chatbubble-outline" size={16} color="#6B7280" />
          <Text style={styles.footerCount}>{item.comments_count}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E94560" />
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>NEXUS</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push('/search/')}>
            <AppIcon name="search-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push('/messaging/')}>
            <AppIcon name="chatbubble-outline" size={20} color="#FFFFFF" />
            {unreadMessages > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadMessages > 99 ? '99+' : unreadMessages}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push('/notifications/')}>
            <AppIcon name="notifications-outline" size={20} color="#FFFFFF" />
            {unreadNotifs > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadNotifs > 99 ? '99+' : unreadNotifs}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchFeed() }} tintColor="#E94560" />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucun post dans votre feed</Text>
            <Text style={styles.emptySubtext}>Suivez des personnes pour voir leurs publications ici</Text>
          </View>
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  logo: { fontSize: 20, fontWeight: '700', color: '#E94560', letterSpacing: 2 },
  headerIcons: { flexDirection: 'row', gap: 12 },
  headerIconBtn: { padding: 4, position: 'relative' },
  badge: {
    position: 'absolute', top: -2, right: -6,
    backgroundColor: '#E94560', borderRadius: 10,
    minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  list: { padding: 16 },
  postCard: {
    backgroundColor: '#16213E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E94560',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  postHeaderText: { flex: 1 },
  authorName: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  authorUsername: { color: '#6B7280', fontSize: 12 },
  postContent: { color: '#D1D5DB', fontSize: 14, lineHeight: 20 },
  postFooter: { flexDirection: 'row', gap: 16, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerCount: { color: '#6B7280', fontSize: 13 },
  empty: { alignItems: 'center', marginTop: 64 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

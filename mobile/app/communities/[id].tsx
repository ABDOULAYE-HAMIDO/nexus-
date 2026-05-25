import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface CommunityDetail {
  id: number
  name: string
  description: string
  description_long: string
  community_type: string
  member_count: number
  post_count: number
  is_member: boolean
  is_pending: boolean
  creator: { id: number; username: string; display_name: string }
  tags: string[]
  created_at: string
}

interface CommunityPost {
  id: number
  content: string
  created_at: string
  author: { id: number; username: string; display_name: string }
  reactions_count: number
  comments_count: number
}

export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [community, setCommunity] = useState<CommunityDetail | null>(null)
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [joinLoading, setJoinLoading] = useState(false)

  const fetchData = async () => {
    if (!id) return
    try {
      const [commRes, postsRes] = await Promise.all([
        apiClient.get(`/communities/${id}/`),
        apiClient.get(`/communities/${id}/posts/`, { params: { page_size: 20 } }).catch(() => null),
      ])
      setCommunity(commRes.data)
      if (postsRes?.data) setPosts(postsRes.data.results || postsRes.data)
    } catch {} finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [id])

  const handleJoinToggle = async () => {
    if (!community) return
    setJoinLoading(true)
    const prev = { ...community }
    setCommunity({ ...community, is_member: !community.is_member, member_count: community.member_count + (community.is_member ? -1 : 1) })
    try {
      if (prev.is_member) await apiClient.post(`/communities/${id}/leave/`)
      else await apiClient.post(`/communities/${id}/join/`)
    } catch { setCommunity(prev) } finally { setJoinLoading(false) }
  }

  const renderPost = ({ item }: { item: CommunityPost }) => (
    <TouchableOpacity style={styles.postCard} onPress={() => router.push(`/post/${item.id}`)}>
      <View style={styles.postHeader}>
        <View style={styles.postAvatar}>
          <Text style={styles.postAvatarText}>{item.author.display_name?.charAt(0) || '?'}</Text>
        </View>
        <Text style={styles.postAuthor}>{item.author.display_name || item.author.username}</Text>
      </View>
      <Text style={styles.postContent} numberOfLines={4}>{item.content}</Text>
      <View style={styles.postFooter}>
        <View style={styles.postFooterItem}>
          <AppIcon name="heart-outline" size={14} color="#6B7280" />
          <Text style={styles.postFooterText}>{item.reactions_count}</Text>
        </View>
        <View style={styles.postFooterItem}>
          <AppIcon name="chatbubble-outline" size={14} color="#6B7280" />
          <Text style={styles.postFooterText}>{item.comments_count}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  if (!community) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Communauté introuvable</Text>
      </SafeAreaView>
    )
  }

  const isRestricted = community.community_type === 'restricted'

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Retour</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor="#E94560" />}
        ListHeaderComponent={
          <View style={styles.commSection}>
            <View style={styles.commIconLarge}>
              <Text style={styles.commIconText}>{community.name?.charAt(0) || '?'}</Text>
            </View>
            <Text style={styles.commName}>{community.name}</Text>
            {community.tags?.length > 0 && (
              <View style={styles.tagsRow}>
                {community.tags.map((tag, i) => (
                  <View key={i} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
                ))}
              </View>
            )}
            <Text style={styles.commDesc}>{community.description}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <AppIcon name="people-outline" size={14} color="#6B7280" />
                <Text style={styles.statText}>{community.member_count} membres</Text>
              </View>
              <View style={styles.statItem}>
                <AppIcon name="document-text-outline" size={14} color="#6B7280" />
                <Text style={styles.statText}>{community.post_count} posts</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.joinBtn, community.is_member && styles.joinBtnActive]}
              onPress={handleJoinToggle}
              disabled={joinLoading}
            >
              <AppIcon
                name={community.is_member ? 'checkmark-circle' : 'person-add-outline'}
                size={18}
                color={community.is_member ? '#10B981' : '#FFFFFF'}
                style={styles.joinBtnIcon}
              />
              <Text style={[styles.joinBtnText, community.is_member && styles.joinBtnTextActive]}>
                {joinLoading ? '...' : community.is_member
                  ? 'Membre'
                  : isRestricted ? 'Demander à rejoindre' : 'Rejoindre'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.postsSectionTitle}>Publications</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucune publication dans cette communauté</Text>
          </View>
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backBtn: { color: '#E94560', fontSize: 16 },
  list: { padding: 16 },
  commSection: { alignItems: 'center', marginBottom: 20 },
  commIconLarge: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: '#E94560', justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  commIconText: { color: '#FFFFFF', fontSize: 32, fontWeight: '700' },
  commName: { color: '#FFFFFF', fontSize: 22, fontWeight: '700', textAlign: 'center' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, justifyContent: 'center' },
  tag: { backgroundColor: 'rgba(233,69,96,0.1)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { color: '#E94560', fontSize: 12 },
  commDesc: { color: '#9CA3AF', fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20, paddingHorizontal: 16 },
  statsRow: { flexDirection: 'row', gap: 24, marginTop: 16, marginBottom: 16 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { color: '#6B7280', fontSize: 14 },
  joinBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#E94560', borderRadius: 8, paddingHorizontal: 32, paddingVertical: 12, marginBottom: 20,
  },
  joinBtnActive: { backgroundColor: 'rgba(16,185,129,0.15)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)' },
  joinBtnIcon: { marginRight: 8 },
  joinBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  joinBtnTextActive: { color: '#10B981' },
  postsSectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', alignSelf: 'flex-start', marginTop: 8, marginBottom: 12 },
  postCard: { backgroundColor: '#16213E', borderRadius: 10, padding: 14, marginBottom: 10 },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  postAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#0F3460', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  postAvatarText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  postAuthor: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  postContent: { color: '#D1D5DB', fontSize: 14, lineHeight: 20 },
  postFooter: { flexDirection: 'row', gap: 16, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  postFooterItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  postFooterText: { color: '#6B7280', fontSize: 12 },
  empty: { alignItems: 'center', marginTop: 32 },
  emptyText: { color: '#6B7280', fontSize: 14 },
  notFound: { color: '#FFFFFF', fontSize: 18, textAlign: 'center', marginTop: 64 },
})

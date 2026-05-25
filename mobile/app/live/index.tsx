import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface LiveStream {
  id: number
  title: string
  description: string
  status: 'live' | 'pending' | 'ended'
  viewer_count: number
  started_at: string | null
  scheduled_at?: string
  streamer: {
    id: number
    username: string
    display_name: string
  }
}

interface VideoRoom {
  id: number
  name: string
  description: string
  status: 'scheduled' | 'waiting' | 'active' | 'ended'
  max_participants: number
  scheduled_at: string
  host: {
    id: number
    username: string
    display_name: string
  }
}

export default function LiveScreen() {
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>([])
  const [rooms, setRooms] = useState<VideoRoom[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [tab, setTab] = useState<'live' | 'scheduled'>('live')

  const fetchData = async () => {
    try {
      const [liveRes, roomRes] = await Promise.all([
        apiClient.get('/live/', { params: { page_size: 50 } }).catch(() => null),
        apiClient.get('/live/rooms/', { params: { page_size: 50 } }).catch(() => null),
      ])
      setLiveStreams(liveRes?.data?.results || liveRes?.data || [])
      setRooms(roomRes?.data?.results || roomRes?.data || [])
    } catch {} finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const renderLiveItem = ({ item }: { item: LiveStream }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/live/${item.id}`)}>
      <View style={styles.cardHeader}>
        <View style={[styles.statusDot, item.status === 'live' && styles.statusLive]} />
        <View style={styles.cardHeaderText}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.streamer}>{item.streamer.display_name || item.streamer.username}</Text>
        </View>
        {item.status === 'live' && (
          <View style={styles.liveBadge}>
            <Text style={styles.liveBadgeText}>LIVE</Text>
            <View style={styles.viewerCountRow}>
              <AppIcon name="eye-outline" size={12} color="#9CA3AF" />
              <Text style={styles.viewerCount}>{item.viewer_count}</Text>
            </View>
          </View>
        )}
      </View>
      {item.description && <Text style={styles.description} numberOfLines={2}>{item.description}</Text>}
    </TouchableOpacity>
  )

  const renderRoomItem = ({ item }: { item: VideoRoom }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/live/room/${item.id}`)}>
      <View style={styles.cardHeader}>
        <AppIcon name="videocam-outline" size={24} color="#FFFFFF" style={styles.roomIcon} />
        <View style={styles.cardHeaderText}>
          <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.streamer}>par {item.host.display_name || item.host.username}</Text>
        </View>
      </View>
      {item.description && <Text style={styles.description} numberOfLines={2}>{item.description}</Text>}
      <View style={styles.metaRow}>
        <View style={styles.metaItemWithIcon}>
          <AppIcon name="calendar-outline" size={14} color="#9CA3AF" />
          <Text style={styles.metaItem}>{new Date(item.scheduled_at).toLocaleDateString('fr-FR')}</Text>
        </View>
        <View style={styles.metaItemWithIcon}>
          <AppIcon name="people-outline" size={14} color="#9CA3AF" />
          <Text style={styles.metaItem}>{item.max_participants} max</Text>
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Live & Salons</Text>
        <Text style={styles.headerSubtitle}>Streaming en direct et webinaires</Text>
      </View>
      <View style={styles.tabRow}>
        <TouchableOpacity style={[styles.tab, tab === 'live' && styles.tabActive]} onPress={() => setTab('live')}>
          <Text style={[styles.tabText, tab === 'live' && styles.tabTextActive]}>En direct</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'scheduled' && styles.tabActive]} onPress={() => setTab('scheduled')}>
          <Text style={[styles.tabText, tab === 'scheduled' && styles.tabTextActive]}>Programmés</Text>
        </TouchableOpacity>
      </View>
      {tab === 'live' ? (
        <FlatList
          data={liveStreams}
          renderItem={renderLiveItem}
          keyExtractor={(item) => `live-${item.id}`}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor="#E94560" />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <AppIcon name="radio-outline" size={48} color="#FFFFFF" style={styles.emptyIcon} />
              <Text style={styles.emptyText}>Aucun live en cours</Text>
              <Text style={styles.emptySubtext}>Les lives apparaîtront ici quand ils commenceront</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={rooms}
          renderItem={renderRoomItem}
          keyExtractor={(item) => `room-${item.id}`}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <AppIcon name="calendar-outline" size={48} color="#FFFFFF" style={styles.emptyIcon} />
              <Text style={styles.emptyText}>Aucun salon programmé</Text>
              <Text style={styles.emptySubtext}>Les événements à venir apparaîtront ici</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  headerSubtitle: { color: '#6B7280', fontSize: 13, marginTop: 2 },
  tabRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 10,
    backgroundColor: '#16213E', borderRadius: 8,
  },
  tabActive: { backgroundColor: 'rgba(233,69,96,0.15)', borderWidth: 1, borderColor: 'rgba(233,69,96,0.3)' },
  tabText: { color: '#6B7280', fontSize: 14, fontWeight: '500' },
  tabTextActive: { color: '#E94560', fontWeight: '700' },
  list: { padding: 16 },
  card: {
    backgroundColor: '#16213E', borderRadius: 12, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#6B7280', marginRight: 10 },
  statusLive: { backgroundColor: '#EF4444' },
  cardHeaderText: { flex: 1 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  streamer: { color: '#8B8FA3', fontSize: 12, marginTop: 2 },
  liveBadge: { alignItems: 'center' },
  liveBadgeText: {
    backgroundColor: '#EF4444', color: '#FFFFFF', fontSize: 11, fontWeight: '700',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, overflow: 'hidden',
  },
  viewerCountRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: 4 },
  viewerCount: { color: '#9CA3AF', fontSize: 11 },
  roomIcon: { marginRight: 12 },
  description: { color: '#D1D5DB', fontSize: 13, lineHeight: 18, marginBottom: 8 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaItemWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  metaItem: { color: '#9CA3AF', fontSize: 12 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../../services/apiClient'

interface VideoRoomDetail {
  id: number
  name: string
  description: string
  status: 'scheduled' | 'waiting' | 'active' | 'ended'
  max_participants: number
  scheduled_at: string
  host: { id: number; username: string; display_name: string }
  participants: { id: number; username: string; display_name: string }[]
  is_participant: boolean
}

export default function VideoRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [room, setRoom] = useState<VideoRoomDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [joinLoading, setJoinLoading] = useState(false)

  const fetchRoom = () => {
    if (!id) return
    apiClient.get(`/live/rooms/${id}/`)
      .then(({ data }: { data: VideoRoomDetail }) => setRoom(data))
      .catch(() => router.back())
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchRoom() }, [id])

  const handleJoinLeave = async () => {
    if (!room) return
    setJoinLoading(true)
    const wasParticipant = room.is_participant
    setRoom({ ...room, is_participant: !wasParticipant })
    try {
      if (wasParticipant) await apiClient.post(`/live/rooms/${id}/leave/`)
      else await apiClient.post(`/live/rooms/${id}/join/`)
      fetchRoom()
    } catch { setRoom(room) } finally { setJoinLoading(false) }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  if (!room) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Salon introuvable</Text>
      </SafeAreaView>
    )
  }

  const isActive = room.status === 'active'

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{room.name}</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.roomCard}>
          <AppIcon name="videocam-outline" size={48} color="#FFFFFF" style={styles.roomIcon} />
          <Text style={styles.roomName}>{room.name}</Text>
          <View style={[styles.statusBadge, isActive && styles.statusActive, room.status === 'ended' && styles.statusEnded]}>
            <Text style={styles.statusText}>
              {room.status === 'active' ? 'En cours' : room.status === 'ended' ? 'Terminé' : 'Programmé'}
            </Text>
          </View>
          {room.description && <Text style={styles.roomDesc}>{room.description}</Text>}
          <View style={styles.metaRow}>
            <View style={styles.metaItemWithIcon}>
              <AppIcon name="calendar-outline" size={14} color="#9CA3AF" />
              <Text style={styles.metaItem}>{new Date(room.scheduled_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            <View style={styles.metaItemWithIcon}>
              <AppIcon name="people-outline" size={14} color="#9CA3AF" />
              <Text style={styles.metaItem}>{room.participants?.length || 0}/{room.max_participants} participants</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Participants ({room.participants?.length || 0})</Text>
        {room.participants?.map((p) => (
          <View key={p.id} style={styles.participantRow}>
            <View style={styles.participantAvatar}>
              <Text style={styles.participantAvatarText}>{p.display_name?.charAt(0) || p.username?.charAt(0) || '?'}</Text>
            </View>
            <Text style={styles.participantName}>{p.display_name || p.username}</Text>
            {p.id === room.host.id && <Text style={styles.hostBadge}>Hôte</Text>}
          </View>
        ))}

        <TouchableOpacity
          style={[styles.joinBtn, room.is_participant && styles.joinBtnActive]}
          onPress={handleJoinLeave}
          disabled={joinLoading}
        >
          <Text style={[styles.joinBtnText, room.is_participant && styles.joinBtnTextActive]}>
            {joinLoading ? '...' : room.is_participant ? 'Quitter le salon' : isActive ? 'Rejoindre' : "S'inscrire"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backBtn: { color: '#E94560', fontSize: 16 },
  headerTitle: { flex: 1, color: '#FFFFFF', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  headerRight: { width: 60 },
  scroll: { padding: 16, paddingBottom: 32 },
  roomCard: {
    backgroundColor: '#16213E', borderRadius: 12, padding: 20,
    alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  roomIcon: { marginBottom: 12 },
  roomName: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  statusBadge: { marginTop: 8, backgroundColor: 'rgba(245,158,11,0.15)', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 4 },
  statusActive: { backgroundColor: 'rgba(16,185,129,0.15)' },
  statusEnded: { backgroundColor: 'rgba(107,114,128,0.15)' },
  statusText: { color: '#F59E0B', fontSize: 13, fontWeight: '600' },
  roomDesc: { color: '#9CA3AF', fontSize: 14, textAlign: 'center', marginTop: 12, lineHeight: 20 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, justifyContent: 'center' },
  metaItemWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  metaItem: { color: '#6B7280', fontSize: 13 },
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginBottom: 12 },
  participantRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  participantAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#0F3460', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  participantAvatarText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  participantName: { color: '#FFFFFF', fontSize: 14, flex: 1 },
  hostBadge: { color: '#E94560', fontSize: 11, fontWeight: '700', backgroundColor: 'rgba(233,69,96,0.1)', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2 },
  joinBtn: {
    marginTop: 20, backgroundColor: '#E94560', borderRadius: 8,
    padding: 16, alignItems: 'center',
  },
  joinBtnActive: { backgroundColor: 'rgba(233,69,96,0.1)', borderWidth: 1, borderColor: 'rgba(233,69,96,0.3)' },
  joinBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  joinBtnTextActive: { color: '#E94560' },
  notFound: { color: '#FFFFFF', fontSize: 18, textAlign: 'center', marginTop: 64 },
})

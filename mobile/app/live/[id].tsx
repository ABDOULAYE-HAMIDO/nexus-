import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, FlatList, TextInput, KeyboardAvoidingView, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface LiveChatMessage {
  id: number
  content: string
  created_at: string
  author: { id: number; username: string; display_name: string }
}

interface LiveStreamDetail {
  id: number
  title: string
  description: string
  status: 'pending' | 'live' | 'ended'
  viewer_count: number
  started_at: string | null
  streamer: { id: number; username: string; display_name: string; avatar_url: string | null }
}

export default function LiveStreamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [stream, setStream] = useState<LiveStreamDetail | null>(null)
  const [messages, setMessages] = useState<LiveChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [chatText, setChatText] = useState('')

  useEffect(() => {
    if (!id) return
    Promise.all([
      apiClient.get(`/live/${id}/`),
      apiClient.get(`/live/${id}/chat/`, { params: { page_size: 50 } }).catch(() => null),
    ]).then(([streamRes, chatRes]) => {
      setStream(streamRes.data)
      if (chatRes?.data) setMessages(chatRes.data.results || chatRes.data)
    }).catch(() => router.back()).finally(() => setLoading(false))
  }, [id])

  const handleSendChat = async () => {
    if (!chatText.trim() || !id) return
    try {
      await apiClient.post(`/live/${id}/chat/`, { content: chatText.trim() })
      setChatText('')
    } catch {}
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  if (!stream) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Stream introuvable</Text>
      </SafeAreaView>
    )
  }

  const isLive = stream.status === 'live'

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{stream.title}</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.streamerCard}>
        <View style={[styles.statusDot, isLive && styles.statusLive]} />
        <View style={styles.streamerAvatar}>
          <Text style={styles.streamerAvatarText}>
            {stream.streamer.display_name?.charAt(0) || stream.streamer.username?.charAt(0) || '?'}
          </Text>
        </View>
        <View style={styles.streamerInfo}>
          <Text style={styles.streamerName}>{stream.streamer.display_name || stream.streamer.username}</Text>
          <View style={styles.streamStatusRow}>
            <AppIcon name={isLive ? 'radio-outline' : stream.status === 'ended' ? 'stop-circle-outline' : 'calendar-outline'} size={14} color="#6B7280" />
            <Text style={styles.streamStatus}>
              {isLive ? `EN DIRECT • ${stream.viewer_count} spectateurs` : stream.status === 'ended' ? 'Terminé' : 'À venir'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.videoPlaceholder}>
        <AppIcon name={isLive ? 'radio-outline' : 'videocam-outline'} size={48} color="#FFFFFF" style={styles.videoPlaceholderIcon} />
        <Text style={styles.videoPlaceholderText}>
          {isLive ? 'Stream en cours...' : stream.status === 'ended' ? 'Stream terminé' : 'Stream à venir'}
        </Text>
        {!isLive && stream.description && (
          <Text style={styles.videoPlaceholderDesc}>{stream.description}</Text>
        )}
      </View>

      {isLive && (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.chatMessage}>
                <Text style={styles.chatAuthor}>{item.author.display_name || item.author.username}:</Text>
                <Text style={styles.chatContent}>{item.content}</Text>
              </View>
            )}
            contentContainerStyle={styles.chatList}
            ListEmptyComponent={<Text style={styles.chatEmpty}>Aucun message dans le chat</Text>}
            inverted={false}
          />
          <View style={styles.chatInputBar}>
            <TextInput
              style={styles.chatInput}
              placeholder="Message..."
              placeholderTextColor="#6B7280"
              value={chatText}
              onChangeText={setChatText}
            />
            <TouchableOpacity style={[styles.chatSendBtn, !chatText.trim() && styles.chatSendDisabled]} onPress={handleSendChat} disabled={!chatText.trim()}>
              <Text style={styles.chatSendText}>Envoyer</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backBtn: { color: '#E94560', fontSize: 16 },
  headerTitle: { flex: 1, color: '#FFFFFF', fontSize: 16, fontWeight: '600', textAlign: 'center', marginHorizontal: 12 },
  headerRight: { width: 60 },
  streamerCard: {
    flexDirection: 'row', alignItems: 'center', padding: 14, margin: 12,
    backgroundColor: '#16213E', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#6B7280', marginRight: 10 },
  statusLive: { backgroundColor: '#EF4444' },
  streamerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E94560', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  streamerAvatarText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  streamerInfo: { flex: 1 },
  streamerName: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  streamStatusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: 6 },
  streamStatus: { color: '#6B7280', fontSize: 12 },
  videoPlaceholder: {
    marginHorizontal: 12, height: 200, backgroundColor: '#0F3460',
    borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  videoPlaceholderIcon: { marginBottom: 8 },
  videoPlaceholderText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginTop: 8 },
  videoPlaceholderDesc: { color: '#9CA3AF', fontSize: 13, marginTop: 4, textAlign: 'center', paddingHorizontal: 32 },
  chatList: { padding: 12, paddingBottom: 60 },
  chatMessage: { flexDirection: 'row', marginBottom: 8 },
  chatAuthor: { color: '#E94560', fontSize: 13, fontWeight: '600', marginRight: 6 },
  chatContent: { color: '#D1D5DB', fontSize: 13, flex: 1 },
  chatEmpty: { color: '#6B7280', fontSize: 13, textAlign: 'center', marginTop: 16 },
  chatInputBar: {
    flexDirection: 'row', alignItems: 'center', padding: 10, paddingBottom: 28,
    backgroundColor: '#16213E', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)',
  },
  chatInput: {
    flex: 1, backgroundColor: '#1A1A2E', borderRadius: 8, padding: 12,
    color: '#FFFFFF', fontSize: 14, marginRight: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  chatSendBtn: { backgroundColor: '#E94560', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 },
  chatSendDisabled: { opacity: 0.5 },
  chatSendText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  notFound: { color: '#FFFFFF', fontSize: 18, textAlign: 'center', marginTop: 64 },
})

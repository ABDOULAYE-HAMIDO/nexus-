import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import apiClient from '../../services/apiClient'

interface Conversation {
  id: number
  participants: Array<{
    id: number
    username: string
    display_name: string
    avatar_url: string | null
  }>
  last_message: {
    content: string
    created_at: string
  } | null
  unread_count: number
}

export default function ConversationsScreen() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get('/messages/conversations/')
      .then(({ data }) => setConversations(data.results || data))
      .catch(() => setConversations([]))
      .finally(() => setLoading(false))
  }, [])

  const renderConversation = ({ item }: { item: Conversation }) => {
    const other = item.participants?.[0]
    return (
      <TouchableOpacity style={styles.card} onPress={() => router.push(`/messaging/${item.id}`)}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {other?.display_name?.charAt(0) || other?.username?.charAt(0) || '?'}
          </Text>
        </View>
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.otherName}>{other?.display_name || other?.username || 'Inconnu'}</Text>
            {item.unread_count > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unread_count}</Text>
              </View>
            )}
          </View>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.last_message?.content || 'Aucun message'}
          </Text>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Aucune conversation</Text>
              <Text style={styles.emptySubtext}>Envoyez un message à quelqu'un pour démarrer</Text>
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
  title: { fontSize: 24, fontWeight: '700', color: '#FFFFFF' },
  list: { padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#16213E',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  cardContent: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  otherName: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  unreadBadge: { backgroundColor: '#E94560', borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  lastMessage: { color: '#6B7280', fontSize: 13, marginTop: 4 },
  empty: { alignItems: 'center', marginTop: 64 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

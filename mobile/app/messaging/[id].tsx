import React, { useEffect, useState, useRef } from 'react'
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, router } from 'expo-router'
import apiClient from '../../services/apiClient'
import { useAuthStore } from '../../store/authStore'

interface Message {
  id: number
  sender: { id: number; username: string; display_name: string }
  content: string
  created_at: string
}

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const currentUserId = useAuthStore((state) => state.user?.id)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const flatListRef = useRef<FlatList>(null)

  useEffect(() => {
    if (!id) return
    apiClient.get(`/messages/conversations/${id}/messages/`)
      .then(({ data }) => setMessages(data.results || data))
      .catch(() => setMessages([]))
      .finally(() => setLoading(false))
  }, [id])

  const sendMessage = async () => {
    if (!input.trim() || !id) return
    const content = input.trim()
    setInput('')
    setSending(true)
    try {
      const { data } = await apiClient.post(`/messages/conversations/${id}/messages/`, { content })
      setMessages((prev) => [...prev, data])
    } catch {
      setInput(content)
    } finally {
      setSending(false)
    }
  }

  const renderMessage = ({ item }: { item: Message }) => {
    const isMine = item.sender?.id === currentUserId
    return (
      <View style={[styles.messageBubble, isMine ? styles.myMessage : styles.theirMessage]}>
        <Text style={[styles.messageText, isMine && styles.myMessageText]}>{item.content}</Text>
        <Text style={styles.messageTime}>
          {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Conversation</Text>
        <View style={{ width: 60 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.messageList}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Aucun message. Envoyez le premier message !</Text>
            </View>
          }
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Écrivez un message..."
            placeholderTextColor="#6B7280"
            value={input}
            onChangeText={setInput}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, (!input.trim() || sending) && styles.sendDisabled]}
            onPress={sendMessage}
            disabled={!input.trim() || sending}
          >
            <Text style={styles.sendText}>{sending ? '...' : 'Envoyer'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backButton: { color: '#E94560', fontSize: 16 },
  headerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  messageList: { padding: 16, flexGrow: 1 },
  messageBubble: { maxWidth: '80%', marginBottom: 8, padding: 12, borderRadius: 12 },
  myMessage: { alignSelf: 'flex-end', backgroundColor: '#E94560' },
  theirMessage: { alignSelf: 'flex-start', backgroundColor: '#16213E' },
  messageText: { color: '#FFFFFF', fontSize: 15 },
  myMessageText: { color: '#FFFFFF' },
  messageTime: { color: 'rgba(255,255,255,0.6)', fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  empty: { alignItems: 'center', marginTop: 64 },
  emptyText: { color: '#6B7280', fontSize: 14, textAlign: 'center' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', backgroundColor: '#1A1A2E' },
  input: { flex: 1, backgroundColor: '#16213E', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: '#FFFFFF', fontSize: 15, maxHeight: 100 },
  sendButton: { backgroundColor: '#E94560', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, marginLeft: 8 },
  sendDisabled: { opacity: 0.5 },
  sendText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
})

import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, TextInput, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface Comment {
  id: number
  content: string
  created_at: string
  author: {
    id: number
    username: string
    display_name: string
    avatar_url: string | null
  }
  parent: number | null
  replies_count: number
}

interface PostDetail {
  id: number
  content: string
  post_type: string
  created_at: string
  author: {
    id: number
    username: string
    display_name: string
    avatar_url: string | null
  }
  reactions_count: number
  comments_count: number
  reposts_count: number
  saves_count: number
  has_reacted: boolean
  has_saved: boolean
}

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [post, setPost] = useState<PostDetail | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchPost = useCallback(async () => {
    if (!id) return
    try {
      const { data } = await apiClient.get(`/posts/${id}/`)
      setPost(data)
    } catch {} finally { setLoading(false) }
  }, [id])

  const fetchComments = useCallback(async () => {
    if (!id) return
    try {
      const { data } = await apiClient.get(`/comments/`, { params: { post: id, page_size: 50 } })
      setComments(data.results || data)
    } catch {}
  }, [id])

  useEffect(() => { fetchPost(); fetchComments() }, [fetchPost, fetchComments])

  const handleReact = async () => {
    if (!post) return
    const prev = { ...post }
    setPost({ ...post, has_reacted: !post.has_reacted, reactions_count: post.reactions_count + (post.has_reacted ? -1 : 1) })
    try {
      if (prev.has_reacted) await apiClient.delete(`/posts/${id}/react/`)
      else await apiClient.post(`/posts/${id}/react/`)
    } catch { setPost(prev) }
  }

  const handleSave = async () => {
    if (!post) return
    const prev = { ...post }
    setPost({ ...post, has_saved: !post.has_saved, saves_count: post.saves_count + (post.has_saved ? -1 : 1) })
    try {
      if (prev.has_saved) await apiClient.delete(`/posts/${id}/save/`)
      else await apiClient.post(`/posts/${id}/save/`)
    } catch { setPost(prev) }
  }

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !id) return
    setSubmitting(true)
    try {
      await apiClient.post(`/comments/`, { post: parseInt(id), content: commentText.trim() })
      setCommentText('')
      fetchComments()
      setPost((p) => p ? { ...p, comments_count: p.comments_count + 1 } : p)
    } catch {} finally { setSubmitting(false) }
  }

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={styles.commentCard}>
      <View style={styles.commentHeader}>
        <View style={styles.commentAvatar}>
          <Text style={styles.commentAvatarText}>
            {item.author.display_name?.charAt(0) || item.author.username?.charAt(0) || '?'}
          </Text>
        </View>
        <View style={styles.commentHeaderText}>
          <Text style={styles.commentAuthor}>{item.author.display_name || item.author.username}</Text>
          <Text style={styles.commentTime}>
            {new Date(item.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </Text>
        </View>
      </View>
      <Text style={styles.commentContent}>{item.content}</Text>
    </View>
  )

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  if (!post) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Publication introuvable</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Retour</Text>
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={comments}
          renderItem={renderComment}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.postSection}>
              <TouchableOpacity
                style={styles.postHeader}
                onPress={() => router.push(`/profile/${post.author.username}`)}
              >
                <View style={styles.avatarSmall}>
                  <Text style={styles.avatarText}>
                    {post.author.display_name?.charAt(0) || post.author.username?.charAt(0) || '?'}
                  </Text>
                </View>
                <View>
                  <Text style={styles.authorName}>{post.author.display_name || post.author.username}</Text>
                  <Text style={styles.authorUsername}>@{post.author.username}</Text>
                </View>
              </TouchableOpacity>
              <Text style={styles.content}>{post.content}</Text>
              <View style={styles.actions}>
                <TouchableOpacity style={styles.actionBtn} onPress={handleReact}>
                  <AppIcon
                    name={post.has_reacted ? 'heart' : 'heart-outline'}
                    size={16}
                    color={post.has_reacted ? '#E94560' : '#6B7280'}
                  />
                  <Text style={[styles.actionCount, post.has_reacted && styles.actionCountActive]}>
                    {post.reactions_count}
                  </Text>
                </TouchableOpacity>
                <View style={styles.actionBtn}>
                  <AppIcon name="chatbubble-outline" size={16} color="#6B7280" />
                  <Text style={styles.actionCount}>{post.comments_count}</Text>
                </View>
                <View style={styles.actionBtn}>
                  <AppIcon name="repeat-outline" size={16} color="#6B7280" />
                  <Text style={styles.actionCount}>{post.reposts_count || 0}</Text>
                </View>
                <TouchableOpacity style={styles.actionBtn} onPress={handleSave}>
                  <AppIcon
                    name={post.has_saved ? 'bookmark' : 'bookmark-outline'}
                    size={16}
                    color={post.has_saved ? '#E94560' : '#6B7280'}
                  />
                  <Text style={[styles.actionCount, post.has_saved && styles.actionCountActive]}>
                    {post.saves_count || 0}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.commentsSectionTitle}>
                Commentaires ({comments.length})
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyComments}>
              <Text style={styles.emptyText}>Aucun commentaire</Text>
              <Text style={styles.emptySubtext}>Soyez le premier à commenter</Text>
            </View>
          }
        />
        <View style={styles.commentInputBar}>
          <TextInput
            style={styles.commentInput}
            placeholder="Écrire un commentaire..."
            placeholderTextColor="#6B7280"
            value={commentText}
            onChangeText={setCommentText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!commentText.trim() || submitting) && styles.sendBtnDisabled]}
            onPress={handleSubmitComment}
            disabled={!commentText.trim() || submitting}
          >
            <Text style={styles.sendBtnText}>{submitting ? '...' : 'Envoyer'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  flex: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backBtn: { color: '#E94560', fontSize: 16 },
  list: { padding: 16, paddingBottom: 80 },
  postSection: { marginBottom: 20 },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatarSmall: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E94560', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  authorName: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  authorUsername: { color: '#6B7280', fontSize: 13 },
  content: { color: '#D1D5DB', fontSize: 16, lineHeight: 24 },
  actions: { flexDirection: 'row', gap: 16, marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionCount: { color: '#6B7280', fontSize: 13 },
  actionCountActive: { color: '#E94560', fontWeight: '600' },
  commentsSectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginTop: 20, marginBottom: 12 },
  commentCard: { backgroundColor: '#16213E', borderRadius: 10, padding: 14, marginBottom: 10 },
  commentHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  commentAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#0F3460', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  commentAvatarText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  commentHeaderText: { flex: 1 },
  commentAuthor: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  commentTime: { color: '#6B7280', fontSize: 11 },
  commentContent: { color: '#D1D5DB', fontSize: 14, lineHeight: 20 },
  emptyComments: { alignItems: 'center', marginTop: 32 },
  emptyText: { color: '#9CA3AF', fontSize: 14 },
  emptySubtext: { color: '#6B7280', fontSize: 12, marginTop: 4 },
  commentInputBar: {
    flexDirection: 'row', alignItems: 'center', padding: 12, paddingBottom: 28,
    backgroundColor: '#16213E', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)',
  },
  commentInput: {
    flex: 1, backgroundColor: '#1A1A2E', borderRadius: 8, padding: 12,
    color: '#FFFFFF', fontSize: 14, maxHeight: 80, marginRight: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  sendBtn: { backgroundColor: '#E94560', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 12 },
  sendBtnDisabled: { opacity: 0.5 },
  sendBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  notFound: { color: '#FFFFFF', fontSize: 18, textAlign: 'center', marginTop: 64 },
})

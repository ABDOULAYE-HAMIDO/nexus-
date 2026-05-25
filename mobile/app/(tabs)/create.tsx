import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

const POST_TYPES = [
  { value: 'short', label: 'Post court' },
  { value: 'article', label: 'Article' },
  { value: 'question', label: 'Question' },
  { value: 'debate', label: 'Débat' },
  { value: 'link', label: 'Lien' },
  { value: 'photo', label: 'Photo(s)' },
]

export default function CreatePostScreen() {
  const [content, setContent] = useState('')
  const [postType, setPostType] = useState('short')
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<string[]>([])

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 10,
    })
    if (!result.canceled) {
      setImages(result.assets.map((a) => a.uri))
    }
  }

  const handleSubmit = async () => {
    if (!content.trim() && images.length === 0) return
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('content', content.trim())
      formData.append('post_type', postType)
      images.forEach((uri, i) => {
        formData.append('images', {
          uri,
          type: 'image/jpeg',
          name: `photo_${i}.jpg`,
        } as any)
      })
      await apiClient.post('/posts/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      router.back()
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.inner}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.cancel}>Annuler</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Nouvelle publication</Text>
          <TouchableOpacity
            style={[styles.publishButton, (!content.trim() && images.length === 0 || loading) && styles.publishDisabled]}
            onPress={handleSubmit}
            disabled={(!content.trim() && images.length === 0) || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.publishText}>Publier</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <TextInput
            style={styles.textInput}
            placeholder="Qu'avez-vous à partager ?"
            placeholderTextColor="#6B7280"
            multiline
            value={content}
            onChangeText={setContent}
            textAlignVertical="top"
          />

          {images.length > 0 && (
            <View style={styles.imagesSection}>
              <Text style={styles.sectionLabel}>Photos ({images.length})</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {images.map((uri, i) => (
                  <View key={i} style={styles.imageWrapper}>
                    <Image source={{ uri }} style={styles.imagePreview} />
                    <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(i)}>
                      <AppIcon name="close" size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.toolbar}>
            <TouchableOpacity style={styles.toolbarBtn} onPress={pickImages}>
              <AppIcon name="images-outline" size={16} color="#D1D5DB" />
              <Text style={styles.toolbarLabel}>Photo</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.typeSection}>
            <Text style={styles.sectionLabel}>Type de publication</Text>
            <View style={styles.typeRow}>
              {POST_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  style={[styles.typeChip, postType === t.value && styles.typeChipActive]}
                  onPress={() => setPostType(t.value)}
                >
                  <Text style={[styles.typeChipText, postType === t.value && styles.typeChipTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  inner: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  cancel: { color: '#6B7280', fontSize: 16 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  publishButton: { backgroundColor: '#E94560', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 8 },
  publishDisabled: { opacity: 0.5 },
  publishText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  content: { flex: 1, padding: 16 },
  textInput: { color: '#FFFFFF', fontSize: 16, minHeight: 160, lineHeight: 24 },
  imagesSection: { marginTop: 12, marginBottom: 8 },
  imageWrapper: { position: 'relative', marginRight: 10 },
  imagePreview: { width: 100, height: 100, borderRadius: 8, backgroundColor: '#16213E' },
  removeImageBtn: {
    position: 'absolute', top: -6, right: -6,
    width: 22, height: 22, borderRadius: 11, backgroundColor: '#E94560',
    justifyContent: 'center', alignItems: 'center',
  },
  sectionLabel: { color: '#8B8FA3', fontSize: 14, fontWeight: '600', marginBottom: 10 },
  toolbar: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  toolbarBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#16213E', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  toolbarLabel: { color: '#D1D5DB', fontSize: 13 },
  typeSection: { marginTop: 8 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#16213E', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  typeChipActive: { backgroundColor: '#E94560', borderColor: '#E94560' },
  typeChipText: { color: '#8B8FA3', fontSize: 13 },
  typeChipTextActive: { color: '#FFFFFF', fontWeight: '600' },
})

import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface CourseDetail {
  id: number
  title: string
  slug: string
  description_short: string
  description_long: string
  content_type: string
  difficulty: string
  duration_minutes: number | null
  enrollment_count: number
  thumbnail: string | null
  video_url: string | null
  category: { id: number; name: string; color: string } | null
  author: { id: number; display_name: string; username: string; avatar_url: string | null }
  is_enrolled: boolean
  progress_pct: number
  tags: string[]
  created_at: string
  updated_at: string
}

export default function CourseDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    if (!slug) return
    apiClient.get(`/academy/courses/${slug}/`)
      .then(({ data }) => setCourse(data))
      .catch(() => router.back())
      .finally(() => setLoading(false))
  }, [slug])

  const handleEnroll = async () => {
    if (!course) return
    setEnrolling(true)
    try {
      await apiClient.post(`/academy/courses/${course.slug}/enroll/`)
      setCourse({ ...course, is_enrolled: true, progress_pct: 0 })
    } catch {} finally {
      setEnrolling(false)
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  if (!course) return null

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppIcon
          name={
            course.content_type === 'video'
              ? 'videocam-outline'
              : course.content_type === 'guide'
                ? 'book-outline'
                : course.content_type === 'certification'
                  ? 'ribbon-outline'
                  : 'document-text-outline'
          }
          size={48}
          color="#FFFFFF"
          style={styles.contentIcon}
        />
        <Text style={styles.title}>{course.title}</Text>

        <View style={styles.metaRow}>
          {course.category && (
            <Text style={[styles.metaItem, { color: course.category.color || '#8B8FA3' }]}>
              {course.category.name}
            </Text>
          )}
          <Text style={styles.metaItem}>
            {course.difficulty === 'beginner' ? 'Débutant' : course.difficulty === 'intermediate' ? 'Intermédiaire' : 'Avancé'}
          </Text>
          {course.duration_minutes && <Text style={styles.metaItem}>{course.duration_minutes} min</Text>}
        </View>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.descriptionLong}>{course.description_long || course.description_short}</Text>

        {course.tags?.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tagsRow}>
              {course.tags.map((tag, i) => (
                <View key={i} style={styles.tag}><Text style={styles.tagText}>#{tag}</Text></View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.bottomInfo}>
          <View style={styles.enrollmentCountRow}>
            <AppIcon name="people-outline" size={16} color="#9CA3AF" />
            <Text style={styles.enrollmentCount}>{course.enrollment_count} inscrits</Text>
          </View>
          {course.is_enrolled && course.progress_pct !== undefined && (
            <Text style={styles.progressText}>{course.progress_pct}% complété</Text>
          )}
        </View>
        {course.is_enrolled ? (
          <TouchableOpacity style={styles.enrolledButton}>
            <AppIcon name="checkmark-circle" size={18} color="#10B981" style={styles.enrolledButtonIcon} />
            <Text style={styles.enrolledButtonText}>Inscrit</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.enrollButton} onPress={handleEnroll} disabled={enrolling}>
            <Text style={styles.enrollButtonText}>{enrolling ? 'Inscription...' : "S'inscrire"}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backButton: { color: '#E94560', fontSize: 16 },
  scroll: { padding: 16, paddingBottom: 100 },
  contentIcon: { marginBottom: 16, marginTop: 8, alignSelf: 'center' },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 12 },
  metaRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  metaItem: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 6,
    paddingHorizontal: 12, paddingVertical: 6, color: '#9CA3AF', fontSize: 13,
  },
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 8 },
  descriptionLong: { color: '#D1D5DB', fontSize: 14, lineHeight: 22, marginBottom: 16 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tag: {
    backgroundColor: 'rgba(233,69,96,0.1)', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  tagText: { color: '#E94560', fontSize: 13 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#16213E', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)',
    padding: 16, paddingBottom: 32,
    flexDirection: 'row', alignItems: 'center',
  },
  bottomInfo: { flex: 1 },
  enrollmentCountRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  enrollmentCount: { color: '#9CA3AF', fontSize: 13 },
  progressText: { color: '#10B981', fontSize: 13, marginTop: 2 },
  enrollButton: {
    backgroundColor: '#E94560', borderRadius: 8,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  enrollButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  enrolledButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.15)', borderRadius: 8,
    paddingHorizontal: 24, paddingVertical: 12,
    borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)',
  },
  enrolledButtonIcon: { marginRight: 8 },
  enrolledButtonText: { color: '#10B981', fontSize: 15, fontWeight: '700' },
})

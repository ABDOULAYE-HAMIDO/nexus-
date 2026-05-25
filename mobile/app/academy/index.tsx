import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface Course {
  id: number
  title: string
  slug: string
  description_short: string
  content_type: string
  difficulty: string
  duration_minutes: number | null
  enrollment_count: number
  thumbnail: string | null
  category: { id: number; name: string; color: string } | null
  author: { id: number; display_name: string; username: string }
}

const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
}

const CONTENT_ICONS: Record<string, string> = {
  article: 'document-text-outline',
  video: 'videocam-outline',
  guide: 'book-outline',
  certification: 'ribbon-outline',
}

export default function AcademyScreen() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchCourses = async () => {
    try {
      const { data } = await apiClient.get('/academy/courses/', { params: { page_size: 50 } })
      setCourses(data.results || data)
    } catch {
      setCourses([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchCourses() }, [])

  const renderCourse = ({ item }: { item: Course }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/academy/${item.slug}`)}>
      <View style={styles.cardHeader}>
        <AppIcon name={CONTENT_ICONS[item.content_type] || 'document-text-outline'} size={28} color="#FFFFFF" />
        <View style={styles.cardHeaderText}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.author}>par {item.author.display_name || item.author.username}</Text>
        </View>
      </View>
      <Text style={styles.description} numberOfLines={2}>{item.description_short}</Text>
      <View style={styles.metaRow}>
        {item.category && (
          <Text style={[styles.metaItem, { color: item.category.color || '#8B8FA3' }]}>
            {item.category.name}
          </Text>
        )}
        <Text style={styles.metaItem}>{DIFFICULTY_LABELS[item.difficulty] || item.difficulty}</Text>
        {item.duration_minutes && <Text style={styles.metaItem}>{item.duration_minutes} min</Text>}
        <View style={styles.metaItemWithIcon}>
          <AppIcon name="people-outline" size={14} color="#9CA3AF" />
          <Text style={styles.metaItem}>{item.enrollment_count}</Text>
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
        <Text style={styles.headerTitle}>Académie</Text>
        <Text style={styles.headerSubtitle}>Cours & tutoriels</Text>
      </View>
      <FlatList
        data={courses}
        renderItem={renderCourse}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchCourses() }} tintColor="#E94560" />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppIcon name="school-outline" size={48} color="#FFFFFF" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>Aucun cours disponible</Text>
            <Text style={styles.emptySubtext}>De nouveaux contenus arrivent régulièrement</Text>
          </View>
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  headerSubtitle: { color: '#6B7280', fontSize: 13, marginTop: 2 },
  list: { padding: 16 },
  card: {
    backgroundColor: '#16213E', borderRadius: 12, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardHeaderText: { flex: 1, marginLeft: 12 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  author: { color: '#8B8FA3', fontSize: 12, marginTop: 2 },
  description: { color: '#D1D5DB', fontSize: 13, lineHeight: 18, marginBottom: 10 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  metaItemWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  metaItem: {
    color: '#9CA3AF', fontSize: 12,
  },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { marginBottom: 16 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

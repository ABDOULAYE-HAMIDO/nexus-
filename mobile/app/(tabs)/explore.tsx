import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import apiClient from '../../services/apiClient'

interface TrendingTopic {
  topic: string
  count: number
}

export default function ExploreScreen() {
  const [topics, setTopics] = useState<TrendingTopic[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get('/search/trending/')
      .then(({ data }) => setTopics(data.results || data))
      .catch(() => setTopics([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Explorer</Text>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={topics}
          keyExtractor={(item) => item.topic}
          contentContainerStyle={styles.list}
          ListHeaderComponent={<Text style={styles.sectionTitle}>Tendances</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.topicCard}>
              <Text style={styles.topicName}>{item.topic}</Text>
              <Text style={styles.topicCount}>{item.count} publications</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Aucune tendance pour le moment</Text>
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
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#FFFFFF', marginBottom: 16 },
  topicCard: {
    backgroundColor: '#16213E',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  topicName: { color: '#FFFFFF', fontSize: 16, fontWeight: '500' },
  topicCount: { color: '#6B7280', fontSize: 13, marginTop: 4 },
  empty: { alignItems: 'center', marginTop: 48 },
  emptyText: { color: '#6B7280', fontSize: 14 },
})

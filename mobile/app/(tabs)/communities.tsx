import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface Community {
  id: number
  name: string
  description: string
  members_count: number
}

export default function CommunitiesScreen() {
  const [communities, setCommunities] = useState<Community[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get('/communities/')
      .then(({ data }) => setCommunities(data.results || data))
      .catch(() => setCommunities([]))
      .finally(() => setLoading(false))
  }, [])

  const renderCommunity = ({ item }: { item: Community }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.communityName}>{item.name}</Text>
        <Text style={styles.communityDesc} numberOfLines={2}>{item.description}</Text>
        <View style={styles.memberCountRow}>
          <AppIcon name="people-outline" size={14} color="#6B7280" />
          <Text style={styles.memberCount}>{item.members_count} membres</Text>
        </View>
      </View>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Communautés</Text>
        <TouchableOpacity style={styles.createButton} onPress={() => router.push('/(tabs)/create')}>
          <Text style={styles.createButtonText}>+ Créer</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={communities}
          renderItem={renderCommunity}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Aucune communauté</Text>
              <Text style={styles.emptySubtext}>Rejoignez ou créez une communauté pour commencer</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  title: { fontSize: 24, fontWeight: '700', color: '#FFFFFF' },
  createButton: { backgroundColor: '#E94560', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 },
  createButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#16213E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0F3460',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  cardContent: { flex: 1 },
  communityName: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  communityDesc: { color: '#8B8FA3', fontSize: 13, marginTop: 4, lineHeight: 18 },
  memberCountRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  memberCount: { color: '#6B7280', fontSize: 12 },
  empty: { alignItems: 'center', marginTop: 64 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

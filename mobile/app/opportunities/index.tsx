import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl, Linking } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import apiClient from '../../services/apiClient'

interface JobOffer {
  id: number
  title: string
  company: string
  location: string
  employment_type: string
  salary_min: number | null
  salary_max: number | null
  currency: string
  description_short: string
  is_remote: boolean
  created_at: string
  application_url: string
}

const EMPLOYMENT_LABELS: Record<string, string> = {
  full_time: 'Temps plein',
  part_time: 'Temps partiel',
  contract: 'Contrat',
  freelance: 'Freelance',
  internship: 'Stage',
}

export default function OpportunitiesScreen() {
  const [offers, setOffers] = useState<JobOffer[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchOffers = async () => {
    try {
      const { data } = await apiClient.get('/opportunities/', { params: { page_size: 50 } })
      setOffers(data.results || data)
    } catch {
      setOffers([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchOffers() }, [])

  const renderOffer = ({ item }: { item: JobOffer }) => (
    <TouchableOpacity style={styles.card} onPress={() => item.application_url ? Linking.openURL(item.application_url) : {}}>
      <View style={styles.cardHeader}>
        <View style={styles.companyIcon}>
          <Text style={styles.companyIconText}>
            {item.company?.charAt(0) || '?'}
          </Text>
        </View>
        <View style={styles.cardHeaderText}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.company}>{item.company}</Text>
        </View>
      </View>
      <View style={styles.metaRow}>
        <Text style={styles.metaItem}>{EMPLOYMENT_LABELS[item.employment_type] || item.employment_type}</Text>
        <Text style={styles.metaItem}>{item.location}</Text>
        {item.is_remote && <Text style={[styles.metaItem, styles.remoteBadge]}>Distant</Text>}
      </View>
      {item.description_short && (
        <Text style={styles.description} numberOfLines={2}>{item.description_short}</Text>
      )}
      {(item.salary_min || item.salary_max) && (
        <Text style={styles.salary}>
          {item.salary_min && item.salary_max
            ? `${item.salary_min.toLocaleString()} - ${item.salary_max.toLocaleString()} ${item.currency}`
            : item.salary_min
              ? `À partir de ${item.salary_min.toLocaleString()} ${item.currency}`
              : `Jusqu'à ${item.salary_max?.toLocaleString()} ${item.currency}`}
        </Text>
      )}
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
        <Text style={styles.headerTitle}>Opportunités</Text>
        <Text style={styles.headerSubtitle}>Emplois & collaborations</Text>
      </View>
      <FlatList
        data={offers}
        renderItem={renderOffer}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOffers() }} tintColor="#E94560" />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💼</Text>
            <Text style={styles.emptyText}>Aucune offre pour le moment</Text>
            <Text style={styles.emptySubtext}>Revenez plus tard pour découvrir de nouvelles opportunités</Text>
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
  companyIcon: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: 'rgba(233,69,96,0.15)',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  companyIconText: { color: '#E94560', fontSize: 20, fontWeight: '700' },
  cardHeaderText: { flex: 1 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  company: { color: '#8B8FA3', fontSize: 13, marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  metaItem: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 4, color: '#9CA3AF', fontSize: 12,
  },
  remoteBadge: { color: '#10B981', backgroundColor: 'rgba(16,185,129,0.1)' },
  description: { color: '#D1D5DB', fontSize: 13, lineHeight: 18, marginBottom: 8 },
  salary: { color: '#10B981', fontSize: 14, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

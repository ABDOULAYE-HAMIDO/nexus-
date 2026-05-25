import React, { useState, useCallback } from 'react'
import { View, Text, TextInput, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'

interface SearchResult {
  type: 'user' | 'post' | 'community' | 'tag'
  id: number
  title: string
  subtitle: string
  icon: string
  score?: number
}

export default function SearchScreen() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); setSearched(false); return }
    setLoading(true)
    setSearched(true)
    try {
      const { data } = await apiClient.get('/search/', { params: { q, page_size: 30 } })
      const items: SearchResult[] = []
      if (data.users) data.users.forEach((u: any) => items.push({ type: 'user', id: u.id, title: u.display_name || u.username, subtitle: `@${u.username}`, icon: 'person-outline' }))
      if (data.posts) data.posts.forEach((p: any) => items.push({ type: 'post', id: p.id, title: p.content?.substring(0, 80) || 'Post', subtitle: p.author?.display_name || '', icon: 'document-text-outline' }))
      if (data.communities) data.communities.forEach((c: any) => items.push({ type: 'community', id: c.id, title: c.name, subtitle: `${c.member_count || 0} membres`, icon: 'people-outline' }))
      if (data.tags) data.tags.forEach((t: any) => items.push({ type: 'tag', id: t.id, title: `#${t.name}`, subtitle: `${t.post_count || 0} publications`, icon: 'pricetag-outline' }))
      setResults(items)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSelect = (item: SearchResult) => {
    if (item.type === 'user') router.push(`/profile/${item.subtitle.replace('@', '')}`)
    else if (item.type === 'post') router.push(`/post/${item.id}`)
    else if (item.type === 'community') router.push(`/communities/${item.id}`)
    else if (item.type === 'tag') setQuery(`#${item.title.replace('#', '')}`)
  }

  const renderResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity style={styles.resultCard} onPress={() => handleSelect(item)}>
      <AppIcon name={item.icon} size={22} color="#FFFFFF" style={styles.resultIcon} />
      <View style={styles.resultText}>
        <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.resultSubtitle}>{item.subtitle}</Text>
      </View>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recherche</Text>
      </View>
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Rechercher des personnes, posts, communautés..."
          placeholderTextColor="#6B7280"
          value={query}
          onChangeText={(text) => { setQuery(text); search(text) }}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={results}
          renderItem={renderResult}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            searched ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Aucun résultat</Text>
                <Text style={styles.emptySubtext}>Essayez d'autres termes de recherche</Text>
              </View>
            ) : (
              <View style={styles.empty}>
                <AppIcon name="search-outline" size={48} color="#FFFFFF" style={styles.emptyIcon} />
                <Text style={styles.emptyText}>Que cherchez-vous ?</Text>
                <Text style={styles.emptySubtext}>Tapez dans la barre de recherche ci-dessus</Text>
              </View>
            )
          }
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  searchBarContainer: { paddingHorizontal: 16, paddingVertical: 12 },
  searchBar: {
    backgroundColor: '#16213E', borderRadius: 10, padding: 14,
    color: '#FFFFFF', fontSize: 15,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  list: { padding: 16 },
  resultCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#16213E', borderRadius: 10, padding: 14,
    marginBottom: 8,
  },
  resultIcon: { marginRight: 12 },
  resultText: { flex: 1 },
  resultTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '500' },
  resultSubtitle: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  emptySubtext: { color: '#6B7280', fontSize: 14, marginTop: 8, textAlign: 'center' },
})

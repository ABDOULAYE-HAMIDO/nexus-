import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'
import { useAuthStore } from '../../store/authStore'
import { useLogout } from '../../hooks/useAuth'

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.username) {
      apiClient.get(`/profiles/${user.username}/`)
        .then(({ data }) => setProfile(data))
        .catch(() => {})
        .finally(() => setLoading(false))
    }
  }, [user?.username])

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.banner}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>
              {profile?.display_name?.charAt(0) || user?.username?.charAt(0) || '?'}
            </Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.displayName}>{profile?.display_name || user?.username}</Text>
          <Text style={styles.username}>@{user?.username}</Text>
          {profile?.headline && <Text style={styles.headline}>{profile.headline}</Text>}

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile?.followers_count || 0}</Text>
              <Text style={styles.statLabel}>Abonnés</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile?.following_count || 0}</Text>
              <Text style={styles.statLabel}>Abonnements</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile?.posts_count || 0}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>DÉCOUVRIR</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/search/')}>
              <AppIcon name="search-outline" size={18} color="#FFFFFF" />
              <Text style={styles.menuLabel}>Recherche</Text>
              <AppIcon name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItemBorder} onPress={() => router.push('/notifications/')}>
              <AppIcon name="notifications-outline" size={18} color="#FFFFFF" />
              <Text style={styles.menuLabel}>Notifications</Text>
              <AppIcon name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItemBorder} onPress={() => router.push('/live/')}>
              <AppIcon name="radio-outline" size={18} color="#FFFFFF" />
              <Text style={styles.menuLabel}>Live & Salons</Text>
              <AppIcon name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.menuSectionTitle}>APPRENDRE</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/academy/')}>
              <AppIcon name="school-outline" size={18} color="#FFFFFF" />
              <Text style={styles.menuLabel}>Académie</Text>
              <AppIcon name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItemBorder} onPress={() => router.push('/opportunities/')}>
              <AppIcon name="briefcase-outline" size={18} color="#FFFFFF" />
              <Text style={styles.menuLabel}>Opportunités</Text>
              <AppIcon name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.menuSectionTitle}>COMPTE</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/premium/')}>
              <AppIcon name="star-outline" size={18} color="#FFFFFF" />
              <Text style={styles.menuLabel}>Premium</Text>
              {user?.is_premium && <Text style={styles.premiumBadge}>ACTIF</Text>}
              <AppIcon name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItemBorder} onPress={() => router.push('/settings/')}>
              <AppIcon name="settings-outline" size={18} color="#FFFFFF" />
              <Text style={styles.menuLabel}>Paramètres</Text>
              <AppIcon name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  scroll: { flexGrow: 1 },
  banner: {
    height: 140,
    backgroundColor: 'linear-gradient(135deg, rgba(233,69,96,0.2), rgba(15,52,96,0.2))',
    justifyContent: 'flex-end',
    paddingLeft: 24,
    paddingBottom: 0,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E94560',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#1A1A2E',
    marginLeft: 24,
    marginBottom: -40,
  },
  avatarText: { color: '#FFFFFF', fontSize: 32, fontWeight: '700' },
  infoSection: { paddingHorizontal: 24, paddingTop: 48 },
  displayName: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  username: { color: '#6B7280', fontSize: 14, marginTop: 2 },
  headline: { color: '#8B8FA3', fontSize: 14, fontStyle: 'italic', marginTop: 4 },
  stats: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 24, paddingVertical: 16, backgroundColor: '#16213E', borderRadius: 12 },
  statItem: { alignItems: 'center' },
  statValue: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  statLabel: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  menuSection: { marginTop: 24, paddingHorizontal: 24 },
  menuSectionTitle: { color: '#6B7280', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginTop: 8 },
  menuCard: { backgroundColor: '#16213E', borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16 },
  menuItemBorder: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  menuLabel: { flex: 1, color: '#FFFFFF', fontSize: 15, marginLeft: 12 },
  premiumBadge: { color: '#10B981', fontSize: 11, fontWeight: '700', marginRight: 8 },
  logoutButton: {
    marginHorizontal: 24,
    marginTop: 32,
    backgroundColor: 'rgba(233,69,96,0.1)',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(233,69,96,0.3)',
  },
  logoutText: { color: '#E94560', fontSize: 16, fontWeight: '600' },
})

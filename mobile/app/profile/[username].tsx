import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'
import { useAuthStore } from '../../store/authStore'

export default function UserProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>()
  const currentUser = useAuthStore((s) => s.user)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [followLoading, setFollowLoading] = useState(false)

  const isOwnProfile = currentUser?.username === username

  const fetchProfile = () => {
    if (!username) return
    apiClient.get(`/profiles/${username}/`)
      .then(({ data }) => setProfile(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchProfile() }, [username])

  const handleFollowToggle = async () => {
    if (!profile || isOwnProfile) return
    setFollowLoading(true)
    const prev = { ...profile }
    const wasFollowing = profile.is_following
    setProfile({
      ...profile,
      is_following: !wasFollowing,
      followers_count: profile.followers_count + (wasFollowing ? -1 : 1),
    })
    try {
      if (wasFollowing) await apiClient.delete(`/profiles/${username}/follow/`)
      else await apiClient.post(`/profiles/${username}/follow/`)
    } catch { setProfile(prev) } finally { setFollowLoading(false) }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Profil introuvable</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Retour</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.banner}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>
              {profile.display_name?.charAt(0) || profile.username?.charAt(0) || '?'}
            </Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.displayName}>{profile.display_name || profile.username}</Text>
          <Text style={styles.username}>@{username}</Text>
          {profile.headline && <Text style={styles.headline}>{profile.headline}</Text>}
          {profile.bio_short && <Text style={styles.bio}>{profile.bio_short}</Text>}

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.followers_count || 0}</Text>
              <Text style={styles.statLabel}>Abonnés</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.following_count || 0}</Text>
              <Text style={styles.statLabel}>Abonnements</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.posts_count || 0}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
          </View>

          {!isOwnProfile && (
            <TouchableOpacity
              style={[styles.followBtn, profile.is_following && styles.followBtnActive]}
              onPress={handleFollowToggle}
              disabled={followLoading}
            >
              <AppIcon
                name={profile.is_following ? 'checkmark-circle' : 'person-add-outline'}
                size={18}
                color={profile.is_following ? '#10B981' : '#FFFFFF'}
                style={styles.followBtnIcon}
              />
              <Text style={[styles.followBtnText, profile.is_following && styles.followBtnTextActive]}>
                {followLoading ? '...' : profile.is_following ? 'Abonné' : 'Suivre'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  headerBar: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  backBtn: { color: '#E94560', fontSize: 16 },
  scroll: { flexGrow: 1 },
  notFound: { color: '#FFFFFF', fontSize: 18, textAlign: 'center', marginTop: 64 },
  banner: { height: 140, backgroundColor: '#0F3460', justifyContent: 'flex-end' },
  avatarLarge: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#E94560',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 4, borderColor: '#1A1A2E', marginLeft: 24, marginBottom: -40,
  },
  avatarText: { color: '#FFFFFF', fontSize: 32, fontWeight: '700' },
  infoSection: { paddingHorizontal: 24, paddingTop: 48 },
  displayName: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  username: { color: '#6B7280', fontSize: 14, marginTop: 2 },
  headline: { color: '#8B8FA3', fontSize: 14, fontStyle: 'italic', marginTop: 4 },
  bio: { color: '#D1D5DB', fontSize: 14, marginTop: 12, lineHeight: 20 },
  stats: {
    flexDirection: 'row', justifyContent: 'space-around', marginTop: 24,
    paddingVertical: 16, backgroundColor: '#16213E', borderRadius: 12,
  },
  statItem: { alignItems: 'center' },
  statValue: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  statLabel: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  followBtn: {
    marginTop: 20, backgroundColor: '#E94560', borderRadius: 8,
    padding: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
  },
  followBtnActive: { backgroundColor: 'rgba(16,185,129,0.15)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)' },
  followBtnIcon: { marginRight: 8 },
  followBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  followBtnTextActive: { color: '#10B981' },
})

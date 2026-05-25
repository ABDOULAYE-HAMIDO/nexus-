import React from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { AppIcon } from '@/components/ui/AppIcon'
import { useAuthStore } from '../../store/authStore'
import { useLogout } from '../../hooks/useAuth'

interface SettingsItem {
  icon: string
  label: string
  route?: string
  action?: 'logout'
  danger?: boolean
}

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()

  const sections: { title: string; items: SettingsItem[] }[] = [
    {
      title: 'Compte',
      items: [
        { icon: 'person-outline', label: 'Profil', route: '/(tabs)/profile' },
        { icon: 'notifications-outline', label: 'Notifications', route: '/notifications' },
        { icon: 'star-outline', label: 'Premium', route: '/premium' },
      ],
    },
    {
      title: 'Contenu',
      items: [
        { icon: 'school-outline', label: 'Académie', route: '/academy' },
        { icon: 'briefcase-outline', label: 'Opportunités', route: '/opportunities' },
        { icon: 'radio-outline', label: 'Live & Salons', route: '/live' },
      ],
    },
    {
      title: 'Application',
      items: [
        { icon: 'help-circle-outline', label: 'Aide', route: '/help' },
        { icon: 'shield-checkmark-outline', label: 'Mentions légales', route: '/legal' },
        { icon: 'log-out-outline', label: 'Déconnexion', action: 'logout', danger: true },
      ],
    },
  ]

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Paramètres</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.username?.charAt(0)?.toUpperCase() || '?'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.display_name || user?.username}</Text>
            <Text style={styles.profileUsername}>@{user?.username}</Text>
          </View>
        </View>

        {sections.map((section, si) => (
          <View key={si} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[styles.menuItem, ii < section.items.length - 1 && styles.menuItemBorder]}
                  onPress={() => {
                    if (item.action === 'logout') logout()
                    else if (item.route) router.push(item.route as any)
                  }}
                >
                  <AppIcon name={item.icon} size={18} color={item.danger ? '#E94560' : '#FFFFFF'} />
                  <Text style={[styles.menuLabel, item.danger && styles.menuLabelDanger]}>{item.label}</Text>
                  <AppIcon name="chevron-forward" size={18} color="#6B7280" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <Text style={styles.version}>NEXUS Intellectuel v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  scroll: { paddingBottom: 32 },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', margin: 16, padding: 16,
    backgroundColor: '#16213E', borderRadius: 12,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: '#E94560',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  profileInfo: { flex: 1 },
  profileName: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  profileUsername: { color: '#6B7280', fontSize: 13, marginTop: 2 },
  section: { marginBottom: 8 },
  sectionTitle: {
    color: '#6B7280', fontSize: 12, fontWeight: '600', textTransform: 'uppercase',
    letterSpacing: 1, marginHorizontal: 16, marginBottom: 8,
  },
  sectionCard: { marginHorizontal: 16, backgroundColor: '#16213E', borderRadius: 12, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  menuLabel: { flex: 1, color: '#FFFFFF', fontSize: 15, marginLeft: 12 },
  menuLabelDanger: { color: '#E94560' },
  version: { color: '#4B5563', fontSize: 12, textAlign: 'center', marginTop: 24 },
})

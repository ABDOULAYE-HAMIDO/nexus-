import React, { useEffect, useState } from 'react'
import { View, Text, TextInput, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import apiClient from '../../../services/apiClient'
import { useAuthStore } from '../../../store/authStore'

export default function EditProfileScreen() {
  const user = useAuthStore((s: any) => s.user)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [headline, setHeadline] = useState('')
  const [bioShort, setBioShort] = useState('')
  const [location, setLocation] = useState('')
  const [website, setWebsite] = useState('')

  useEffect(() => {
    if (!user?.username) return
    apiClient.get(`/profiles/${user.username}/`)
      .then(({ data }: { data: any }) => {
        setDisplayName(data.display_name || '')
        setHeadline(data.headline || '')
        setBioShort(data.bio_short || '')
        setLocation(data.location || '')
        setWebsite(data.website || '')
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user?.username])

  const handleSave = async () => {
    setSaving(true)
    try {
      await apiClient.patch(`/profiles/${user?.username}/`, {
        display_name: displayName,
        headline,
        bio_short: bioShort,
        location,
        website,
      })
      Alert.alert('Succès', 'Profil mis à jour')
      router.back()
    } catch {
      Alert.alert('Erreur', 'Impossible de mettre à jour le profil')
    } finally { setSaving(false) }
  }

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
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelBtn}>Annuler</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Modifier le profil</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          <Text style={[styles.saveBtn, saving && styles.saveBtnDisabled]}>{saving ? '...' : 'Enregistrer'}</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Nom d'affichage</Text>
          <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} placeholderTextColor="#6B7280" placeholder="Votre nom public" maxLength={50} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Titre / Headline</Text>
          <TextInput style={styles.input} value={headline} onChangeText={setHeadline} placeholderTextColor="#6B7280" placeholder="Ex: Philosophe, ingénieur..." maxLength={120} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Bio (courte)</Text>
          <TextInput style={[styles.input, styles.textArea]} value={bioShort} onChangeText={setBioShort} placeholderTextColor="#6B7280" placeholder="Parlez de vous en quelques mots" multiline maxLength={300} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Localisation</Text>
          <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholderTextColor="#6B7280" placeholder="Ville, pays" maxLength={60} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Site web</Text>
          <TextInput style={styles.input} value={website} onChangeText={setWebsite} placeholderTextColor="#6B7280" placeholder="https://" keyboardType="url" autoCapitalize="none" maxLength={200} />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  cancelBtn: { color: '#9CA3AF', fontSize: 16 },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  saveBtn: { color: '#E94560', fontSize: 16, fontWeight: '600' },
  saveBtnDisabled: { opacity: 0.5 },
  scroll: { padding: 16 },
  fieldGroup: { marginBottom: 20 },
  label: { color: '#9CA3AF', fontSize: 13, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    backgroundColor: '#16213E', borderRadius: 10, padding: 14,
    color: '#FFFFFF', fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
})

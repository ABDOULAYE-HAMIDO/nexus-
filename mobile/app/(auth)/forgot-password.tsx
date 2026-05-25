import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Link, router } from 'expo-router'
import apiClient from '../../services/apiClient'

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleReset = async () => {
    setLoading(true)
    setError(null)
    try {
      await apiClient.post('/auth/password-reset/', { email })
      setSent(true)
    } catch {
      setError("Aucun compte trouvé avec cet email.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.inner}>
        <View style={styles.form}>
          <Text style={styles.title}>Réinitialisation du mot de passe</Text>

          {sent ? (
            <>
              <Text style={styles.success}>
                Un email de réinitialisation vous a été envoyé si l'adresse existe dans notre système.
              </Text>
              <TouchableOpacity style={styles.button} onPress={() => router.replace('/(auth)/login')}>
                <Text style={styles.buttonText}>Retour à la connexion</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {error && <Text style={styles.error}>{error}</Text>}
              <TextInput
                style={styles.input}
                placeholder="Votre adresse email"
                placeholderTextColor="#6B7280"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleReset}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Envoyer le lien</Text>
                )}
              </TouchableOpacity>
              <Link href="/(auth)/login" style={styles.link}>
                Retour à la connexion
              </Link>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  inner: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  form: { width: '100%' },
  title: { fontSize: 24, fontWeight: '600', color: '#FFFFFF', marginBottom: 24 },
  error: { color: '#E94560', fontSize: 14, marginBottom: 12, textAlign: 'center' },
  success: { color: '#38A169', fontSize: 14, marginBottom: 24, textAlign: 'center', lineHeight: 20 },
  input: {
    backgroundColor: '#16213E',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  button: { backgroundColor: '#E94560', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  link: { color: '#E94560', textAlign: 'center', marginTop: 16, fontSize: 14 },
})

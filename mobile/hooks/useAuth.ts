import { useState } from 'react'
import { router } from 'expo-router'
import apiClient from '../services/apiClient'
import { useAuthStore } from '../store/authStore'

export function useLogin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const setAuth = useAuthStore((s) => s.setAuth)

  const login = async (email: string, password: string) => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await apiClient.post('/auth/token/', { email, password })
      await setAuth(data.user, data.access, data.refresh)
      router.replace('/(tabs)')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Email ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  return { login, loading, error }
}

export function useRegister() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const setAuth = useAuthStore((s) => s.setAuth)

  const register = async (email: string, username: string, password: string) => {
    setLoading(true)
    setError(null)
    try {
      await apiClient.post('/auth/register/', { email, username, password, password_confirm: password })
      const { data } = await apiClient.post('/auth/token/', { email, password })
      await setAuth(data.user, data.access, data.refresh)
      router.replace('/(tabs)')
    } catch (err: any) {
      const msg = err.response?.data
      setError(
        msg?.email?.[0] || msg?.username?.[0] || msg?.password?.[0] || "Erreur lors de l'inscription."
      )
    } finally {
      setLoading(false)
    }
  }

  return { register, loading, error }
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout)

  const handleLogout = async () => {
    await logout()
    router.replace('/(auth)/login')
  }

  return handleLogout
}

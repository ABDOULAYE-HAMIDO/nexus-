import { useAuthStore } from '@/store/authStore'
import apiClient from '@/services/apiClient'

export function useAuth() {
  const store = useAuthStore()

  const fetchMe = async () => {
    try {
      const response = await apiClient.get('/auth/me/')
      store.setUser({ ...response.data.user, email: response.data.user?.email || '' })
      return response.data
    } catch (error) {
      store.logout()
      throw error
    }
  }

  const login = async (email: string, password: string) => {
    const response = await apiClient.post('/auth/token/', { email, password })
    const { access, refresh, user } = response.data
    store.login(user, access, refresh)
    return user
  }

  const register = async (email: string, username: string, password: string, passwordConfirm: string) => {
    const response = await apiClient.post('/auth/register/', {
      email, username, password, password_confirm: passwordConfirm,
    })
    return response.data
  }

  const logout = () => {
    const refreshToken = store.refreshToken
    if (refreshToken) {
      apiClient.post('/auth/token/blacklist/', { refresh: refreshToken }).catch(() => {})
    }
    store.logout()
  }

  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    login,
    register,
    logout,
    fetchMe,
  }
}

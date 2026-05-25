import { create } from 'zustand'
import * as SecureStore from 'expo-secure-store'

interface AuthState {
  isAuthenticated: boolean
  user: {
    id: number
    email: string
    username: string
    display_name: string
    avatar_url: string | null
    is_premium: boolean
    is_organization: boolean
  } | null
  setAuth: (user: AuthState['user'], access: string, refresh: string) => Promise<void>
  logout: () => Promise<void>
  loadStoredAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,

  setAuth: async (user, access, refresh) => {
    await SecureStore.setItemAsync('access_token', access)
    await SecureStore.setItemAsync('refresh_token', refresh)
    set({ isAuthenticated: true, user })
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('access_token')
    await SecureStore.deleteItemAsync('refresh_token')
    set({ isAuthenticated: false, user: null })
  },

  loadStoredAuth: async () => {
    try {
      const access = await SecureStore.getItemAsync('access_token')
      if (access) {
        const payload = JSON.parse(atob(access.split('.')[1]))
        set({
          isAuthenticated: true,
          user: {
            id: payload.user_id,
            username: payload.username || '',
            email: '',
            display_name: '',
            avatar_url: null,
            is_premium: payload.is_premium || false,
            is_organization: payload.is_organization || false,
          },
        })
      }
    } catch {
      await SecureStore.deleteItemAsync('access_token')
      await SecureStore.deleteItemAsync('refresh_token')
    }
  },
}))

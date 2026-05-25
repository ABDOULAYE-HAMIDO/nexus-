/**
 * Store Zustand global d'authentification.
 * Persiste les tokens dans localStorage de façon sécurisée.
 * Exposé via le hook useAuth() dans hooks/useAuth.ts.
 */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface User {
  id: number
  email: string
  username: string
  is_premium: boolean
  is_organization: boolean
  is_staff?: boolean
  avatar_url: string | null
  display_name: string
  headline: string
  followers_count: number
}

interface AuthState {
  // État
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean

  // Actions
  setTokens: (access: string, refresh: string) => void
  setUser: (user: User) => void
  login: (user: User, access: string, refresh: string) => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // État initial
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      // Définir les tokens après refresh automatique
      setTokens: (access, refresh) => set({
        accessToken: access,
        refreshToken: refresh,
        isAuthenticated: true,
      }),

      // Définir l'utilisateur (après fetch /api/v1/auth/me/)
      setUser: (user) => set({ user, isAuthenticated: true }),

      // Login complet : tokens + user
      login: (user, access, refresh) => set({
        user,
        accessToken: access,
        refreshToken: refresh,
        isAuthenticated: true,
      }),

      // Déconnexion : vider tout
      logout: () => set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      }),

      // Mise à jour partielle des données user (ex: après modification profil)
      updateUser: (updates) => {
        const currentUser = get().user
        if (currentUser) {
          set({ user: { ...currentUser, ...updates } })
        }
      },
    }),
    {
      name: 'nexus-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Persister uniquement les tokens et les données user de base
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

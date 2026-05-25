import apiClient from '@/services/apiClient'
import type { TwoFAStatus, TwoFASetup, SocialProvidersResponse, SocialLinkPayload } from '../types'

export const authService = {
  async get2FAStatus(): Promise<TwoFAStatus> {
    const { data } = await apiClient.get<TwoFAStatus>('/auth/2fa/status/')
    return data
  },

  async setup2FA(): Promise<TwoFASetup> {
    const { data } = await apiClient.post<TwoFASetup>('/auth/2fa/setup/')
    return data
  },

  async verify2FA(code: string) {
    const { data } = await apiClient.post('/auth/2fa/verify/', { code })
    return data
  },

  async disable2FA(code: string) {
    const { data } = await apiClient.post('/auth/2fa/disable/', { code })
    return data
  },

  async getSocialProviders(): Promise<SocialProvidersResponse> {
    const { data } = await apiClient.get<SocialProvidersResponse>('/auth/social/providers/')
    return data
  },

  async linkSocialProvider(provider: string, payload: SocialLinkPayload) {
    const { data } = await apiClient.post(`/auth/social/${provider}/link/`, payload)
    return data
  },

  async unlinkSocialProvider(provider: string) {
    const { data } = await apiClient.post(`/auth/social/${provider}/unlink/`)
    return data
  },
}

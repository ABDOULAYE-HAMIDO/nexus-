import apiClient from '@/services/apiClient'
import { Profile, EditProfilePayload, ProfileStatsData } from '../types'

export const profileService = {
  getProfile: async (username: string) => {
    const { data } = await apiClient.get<Profile>(`/profiles/${username}/`)
    return data
  },

  updateProfile: async (payload: EditProfilePayload) => {
    const { data } = await apiClient.patch<Profile>('/auth/me/', payload)
    return data
  },

  uploadAvatar: async (file: File) => {
    const formData = new FormData()
    formData.append('avatar', file)
    const { data } = await apiClient.patch<Profile>('/auth/me/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  uploadBanner: async (file: File) => {
    const formData = new FormData()
    formData.append('banner', file)
    const { data } = await apiClient.patch<Profile>('/auth/me/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  follow: async (username: string) => {
    const { data } = await apiClient.post(`/profiles/${username}/follow/`)
    return data
  },

  unfollow: async (username: string) => {
    const { data } = await apiClient.post(`/profiles/${username}/unfollow/`)
    return data
  },

  getFollowers: async (username: string) => {
    const { data } = await apiClient.get(`/profiles/${username}/followers/`)
    return data
  },

  getFollowing: async (username: string) => {
    const { data } = await apiClient.get(`/profiles/${username}/following/`)
    return data
  },

  getProfileStats: async (username: string) => {
    const { data } = await apiClient.get<ProfileStatsData>(`/profiles/${username}/stats/`)
    return data
  },
}

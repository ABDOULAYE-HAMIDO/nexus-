import apiClient from '@/services/apiClient'
import { Community, CommunityDetail, CreateCommunityPayload } from '../types'

export const communityService = {
  getCommunities: async (page = 1) => {
    const { data } = await apiClient.get('/communities/', { params: { page } })
    return data
  },

  getCommunity: async (slug: string) => {
    const { data } = await apiClient.get<CommunityDetail>(`/communities/${slug}/`)
    return data
  },

  createCommunity: async (payload: CreateCommunityPayload) => {
    const formData = new FormData()
    formData.append('name', payload.name)
    formData.append('description_short', payload.description_short)
    formData.append('description_long', payload.description_long)
    formData.append('community_type', payload.community_type)
    payload.domains.forEach((d) => formData.append('domains', d))
    if (payload.avatar) formData.append('avatar', payload.avatar)
    if (payload.banner) formData.append('banner', payload.banner)
    const { data } = await apiClient.post<Community>('/communities/create/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  joinCommunity: async (slug: string) => {
    const { data } = await apiClient.post(`/communities/${slug}/join/`)
    return data
  },

  leaveCommunity: async (slug: string) => {
    const { data } = await apiClient.post(`/communities/${slug}/leave/`)
    return data
  },

  getMembers: async (slug: string, page = 1) => {
    const { data } = await apiClient.get(`/communities/${slug}/members/`, { params: { page } })
    return data
  },

  updateCommunity: async (slug: string, payload: Partial<CreateCommunityPayload>) => {
    const formData = new FormData()
    Object.entries(payload).forEach(([key, value]) => {
      if (value instanceof File) formData.append(key, value)
      else if (Array.isArray(value)) value.forEach((v) => formData.append(key, v))
      else if (value !== undefined) formData.append(key, String(value))
    })
    const { data } = await apiClient.patch(`/communities/${slug}/update/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}

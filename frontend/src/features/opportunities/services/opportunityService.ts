import apiClient from '@/services/apiClient'
import { JobOffer, Application, JobAlert } from '../types'

export const opportunityService = {
  getOffers: async (params?: Record<string, unknown>) => {
    const { data } = await apiClient.get('/opportunities/', { params })
    return data
  },

  getOffer: async (id: number) => {
    const { data } = await apiClient.get<JobOffer>(`/opportunities/${id}/`)
    return data
  },

  createOffer: async (payload: Partial<JobOffer> & { logo?: File | null }) => {
    const formData = new FormData()
    for (const [key, value] of Object.entries(payload)) {
      if (value instanceof File) {
        formData.append(key, value)
      } else if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value))
        } else {
          formData.append(key, String(value))
        }
      }
    }
    const { data } = await apiClient.post<JobOffer>('/opportunities/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  apply: async (offerId: number, payload: { cover_letter: string; cv_url?: string; portfolio_url?: string }) => {
    const { data } = await apiClient.post(`/opportunities/${offerId}/apply/`, payload)
    return data
  },

  getApplications: async () => {
    const { data } = await apiClient.get<Application[]>('/opportunities/my-applications/')
    return data
  },

  saveOffer: async (offerId: number) => {
    const { data } = await apiClient.post(`/opportunities/${offerId}/save/`)
    return data
  },

  unsaveOffer: async (offerId: number) => {
    await apiClient.delete(`/opportunities/${offerId}/save/`)
  },

  getSavedOffers: async () => {
    const { data } = await apiClient.get('/opportunities/my-saved/')
    return data
  },

  getAlerts: async () => {
    const { data } = await apiClient.get<JobAlert[]>('/opportunities/alerts/')
    return data
  },

  createAlert: async (payload: Partial<JobAlert>) => {
    const { data } = await apiClient.post<JobAlert>('/opportunities/alerts/', payload)
    return data
  },

  deleteAlert: async (id: number) => {
    await apiClient.delete(`/opportunities/alerts/${id}/`)
  },
}

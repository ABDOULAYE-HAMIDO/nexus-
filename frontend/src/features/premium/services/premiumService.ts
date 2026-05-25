import apiClient from '@/services/apiClient'
import { Plan } from '../types'

export const premiumService = {
  getPlans: async () => {
    const { data } = await apiClient.get<Plan[]>('/premium/plans/')
    return data
  },

  getSubscription: async () => {
    const { data } = await apiClient.get('/premium/subscription/')
    return data
  },

  createCheckout: async (plan: string) => {
    const { data } = await apiClient.post<{ checkout_url: string }>('/premium/checkout/', { plan })
    return data
  },

  createPortal: async () => {
    const { data } = await apiClient.post<{ portal_url: string }>('/premium/portal/')
    return data
  },
}

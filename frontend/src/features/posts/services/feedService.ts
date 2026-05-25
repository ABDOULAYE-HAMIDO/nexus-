import apiClient from '@/services/apiClient'

export const feedService = {
  getFeed: async (page = 1) => {
    const { data } = await apiClient.get('/feed/', { params: { page } })
    return data
  },

  getExplore: async (page = 1) => {
    const { data } = await apiClient.get('/feed/explore/', { params: { page } })
    return data
  },
}

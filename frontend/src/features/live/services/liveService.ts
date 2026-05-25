import apiClient from '@/services/apiClient'
import { LiveStream, VideoRoom } from '../types'

export const liveService = {
  getLiveStreams: async () => {
    const { data } = await apiClient.get<LiveStream[]>('/live/')
    return data
  },

  getLiveStream: async (id: number) => {
    const { data } = await apiClient.get<LiveStream>(`/live/${id}/`)
    return data
  },

  createLiveStream: async (payload: { title: string; description?: string; audience?: string }) => {
    const { data } = await apiClient.post<LiveStream>('/live/create/', payload)
    return data
  },

  startLive: async (id: number) => {
    const { data } = await apiClient.post(`/live/${id}/start/`)
    return data
  },

  endLive: async (id: number) => {
    const { data } = await apiClient.post(`/live/${id}/end/`)
    return data
  },

  getRooms: async () => {
    const { data } = await apiClient.get('/live/rooms/')
    return data
  },

  getRoom: async (id: number) => {
    const { data } = await apiClient.get<VideoRoom>(`/live/rooms/${id}/`)
    return data
  },

  createRoom: async (payload: { name: string; description?: string; scheduled_at?: string; max_participants?: number; participant_ids?: number[] }) => {
    const { data } = await apiClient.post<VideoRoom>('/live/rooms/create/', payload)
    return data
  },

  joinRoom: async (id: number) => {
    const { data } = await apiClient.post(`/live/rooms/${id}/join/`)
    return data
  },

  leaveRoom: async (id: number) => {
    const { data } = await apiClient.post(`/live/rooms/${id}/leave/`)
    return data
  },

  endRoom: async (id: number) => {
    const { data } = await apiClient.post(`/live/rooms/${id}/end/`)
    return data
  },
}

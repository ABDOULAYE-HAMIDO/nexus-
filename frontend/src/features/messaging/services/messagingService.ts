import apiClient from '@/services/apiClient'
import { Conversation, Message, SendMessagePayload } from '../types'

export const messagingService = {
  getConversations: async () => {
    const { data } = await apiClient.get<Conversation[]>('/messages/conversations/')
    return data
  },

  getConversation: async (id: number) => {
    const { data } = await apiClient.get<Conversation>(`/messages/conversations/${id}/`)
    return data
  },

  getMessages: async (conversationId: number, page = 1) => {
    const { data } = await apiClient.get(`/messages/conversations/${conversationId}/messages/`, { params: { page } })
    return data
  },

  sendMessage: async (conversationId: number, payload: SendMessagePayload) => {
    const { data } = await apiClient.post<Message>(`/messages/conversations/${conversationId}/messages/`, payload)
    return data
  },

  createConversation: async (participantIds: number[]) => {
    const { data } = await apiClient.post<Conversation>('/messages/conversations/', { participantIds })
    return data
  },

  markAsRead: async (conversationId: number) => {
    await apiClient.post(`/messages/conversations/${conversationId}/read/`)
  },

  reactToMessage: async (conversationId: number, messageId: number, reaction: string) => {
    const { data } = await apiClient.post(`/messages/conversations/${conversationId}/messages/${messageId}/react/`, { reaction })
    return data
  },

  removeReaction: async (conversationId: number, messageId: number, reaction: string) => {
    await apiClient.delete(`/messages/conversations/${conversationId}/messages/${messageId}/react/`, { data: { reaction } })
  },
}

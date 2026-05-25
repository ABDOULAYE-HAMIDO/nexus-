import { create } from 'zustand'
import { Conversation, Message } from '../types'

interface MessagingState {
  conversations: Conversation[]
  activeConversation: Conversation | null
  messages: Message[]
  setConversations: (conversations: Conversation[]) => void
  setActiveConversation: (conversation: Conversation | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  markConversationRead: (conversationId: number) => void
}

export const useMessagingStore = create<MessagingState>((set) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (conversation) => set({ activeConversation: conversation }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  markConversationRead: (conversationId) => set((state) => ({
    conversations: state.conversations.map((c) =>
      c.id === conversationId ? { ...c, unread_count: 0 } : c
    ),
  })),
}))

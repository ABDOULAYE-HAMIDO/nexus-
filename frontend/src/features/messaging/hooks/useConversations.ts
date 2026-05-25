import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { messagingService } from '../services/messagingService'
import { useMessagingStore } from '../store/messagingStore'
import { useEffect, useRef } from 'react'
import { SendMessagePayload } from '../types'

export function useConversations() {
  const setConversations = useMessagingStore((s) => s.setConversations)

  const setConvRef = useRef(setConversations)
  setConvRef.current = setConversations

  const query = useQuery({
    queryKey: ['conversations'],
    queryFn: () => messagingService.getConversations(),
  })

  useEffect(() => {
    if (query.data) setConvRef.current(query.data)
  }, [query.data])

  return query
}

export function useMessages(conversationId: number | null) {
  const setMessages = useMessagingStore((s) => s.setMessages)

  const setMsgRef = useRef(setMessages)
  setMsgRef.current = setMessages

  const query = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => messagingService.getMessages(conversationId!),
    enabled: !!conversationId,
  })

  useEffect(() => {
    if (query.data) setMsgRef.current(query.data.results || query.data)
  }, [query.data])

  return query
}

export function useSendMessage(conversationId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: string | SendMessagePayload) => {
      const data = typeof payload === 'string' ? { content: payload } : payload
      return messagingService.sendMessage(conversationId, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}

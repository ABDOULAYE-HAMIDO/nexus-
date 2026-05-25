import { useEffect, useRef, useCallback, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useMessagingStore } from '../store/messagingStore'
import { SendMessagePayload } from '../types'

const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

interface TypingUser {
  userId: number
  username: string
}

export function useChatWebSocket(conversationId: number | null) {
  const wsRef = useRef<WebSocket | null>(null)
  const token = useAuthStore((state) => state.accessToken)
  const addMessage = useMessagingStore((s) => s.addMessage)
  const markConversationRead = useMessagingStore((s) => s.markConversationRead)
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([])
  const isTypingRef = useRef(false)
  const typingDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const addMessageRef = useRef(addMessage)
  addMessageRef.current = addMessage
  const markReadRef = useRef(markConversationRead)
  markReadRef.current = markConversationRead

  useEffect(() => {
    if (!conversationId || !token) return

    const url = `${WS_BASE}/ws/chat/${conversationId}/?token=${token}`
    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        switch (data.type) {
          case 'chat_message':
            addMessageRef.current(data.message)
            break
          case 'typing':
            if (!data.is_typing) {
              setTypingUsers((prev) => prev.filter((u) => u.userId !== data.user_id))
            } else {
              setTypingUsers((prev) => {
                if (prev.some((u) => u.userId === data.user_id)) return prev
                return [...prev, { userId: data.user_id, username: data.username }]
              })
              setTimeout(() => {
                setTypingUsers((prev) => prev.filter((u) => u.userId !== data.user_id))
              }, 4000)
            }
            break
        }
      } catch (error) {
        void error
      }
    }

    ws.onclose = () => {
      wsRef.current = null
    }

    return () => {
      ws.close()
      wsRef.current = null
    }
  }, [conversationId, token])

  const sendMessage = useCallback((payload: SendMessagePayload) => {
    const ws = wsRef.current
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'send_message', ...payload }))
    }
  }, [])

  const sendTyping = useCallback((isTyping: boolean) => {
    const ws = wsRef.current
    if (ws?.readyState !== WebSocket.OPEN) return
    if (isTypingRef.current === isTyping) return

    if (typingDebounceRef.current) clearTimeout(typingDebounceRef.current)

    if (isTyping) {
      isTypingRef.current = true
      ws.send(JSON.stringify({ type: 'typing', is_typing: true }))
    } else {
      typingDebounceRef.current = setTimeout(() => {
        isTypingRef.current = false
        ws.send(JSON.stringify({ type: 'typing', is_typing: false }))
      }, 1000)
    }
  }, [])

  const sendMarkRead = useCallback(() => {
    const ws = wsRef.current
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'mark_read' }))
      markReadRef.current(conversationId!)
    }
  }, [conversationId])

  return { sendMessage, sendTyping, sendMarkRead, typingUsers, isConnected: !!wsRef.current }
}

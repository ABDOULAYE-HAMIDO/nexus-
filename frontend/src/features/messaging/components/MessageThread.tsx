import { useEffect, useRef } from 'react'
import { Message } from '../types'
import { MessageBubble } from './MessageBubble'
import { useAuthStore } from '@/store/authStore'

interface MessageThreadProps {
  messages: Message[]
  loading?: boolean
}

export function MessageThread({ messages, loading }: MessageThreadProps) {
  const userId = useAuthStore((state) => state.user?.id)
  const bottomRef = useRef<HTMLDivElement>(null)
  const prevLenRef = useRef(0)

  useEffect(() => {
    if (messages.length > prevLenRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
    prevLenRef.current = messages.length
  }, [messages.length])

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-1">
      {loading && (
        <div className="flex justify-center py-4">
          <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {messages.map((msg, idx) => {
        const prev = messages[idx - 1]
        const isGrouped = prev && prev.sender?.id === msg.sender?.id
          && new Date(msg.created_at).getTime() - new Date(prev.created_at).getTime() < 120000
          && msg.message_type !== 'system'
        return (
          <MessageBubble key={msg.id} message={msg} isOwn={msg.sender?.id === userId} isGrouped={isGrouped} />
        )
      })}
      <div ref={bottomRef} />
    </div>
  )
}

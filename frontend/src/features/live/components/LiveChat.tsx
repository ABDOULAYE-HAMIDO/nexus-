import { useState, useEffect, useRef } from 'react'
import { Send, Heart, ThumbsUp, Laugh, PartyPopper, type LucideIcon } from 'lucide-react'
import { Avatar } from '@/components/shared/Avatar'
import { LiveChatMessage } from '../types'
import { clsx } from 'clsx'

const reactions = [
  { icon: Heart, label: 'Coeur' },
  { icon: ThumbsUp, label: 'Pouce' },
  { icon: Laugh, label: 'Rire' },
  { icon: PartyPopper, label: 'Fête' },
]

interface FloatingReaction {
  id: number
  icon: LucideIcon
  x: number
}

interface LiveChatProps {
  streamId: number
  messages: LiveChatMessage[]
  onSend: (content: string) => void
  onReaction: (type: string) => void
}

export default function LiveChat({ messages, onSend, onReaction }: LiveChatProps) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([])
  const nextId = useRef(0)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleReaction = (label: string, icon: LucideIcon) => {
    const id = nextId.current++
    setFloatingReactions((prev) => [...prev, { id, icon, x: Math.random() * 60 + 20 }])
    setTimeout(() => setFloatingReactions((prev) => prev.filter((reaction) => reaction.id !== id)), 2000)
    onReaction(label)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (text) { onSend(text); setInput('') }
  }

  return (
    <div className="flex flex-col h-full bg-secondary-dark rounded-xl border border-[rgba(255,255,255,0.08)] relative overflow-hidden">
      {/* Floating reaction overlay */}
      {floatingReactions.map((reaction) => {
        const Icon = reaction.icon
        return (
          <span
            key={reaction.id}
            className="absolute z-10 pointer-events-none animate-float-up text-accent-red"
            style={{ left: `${reaction.x}%`, bottom: '40%' }}
          >
            <Icon size={20} />
          </span>
        )
      })}

      <div className="px-3 py-2 border-b border-[rgba(255,255,255,0.08)] shrink-0">
        <span className="text-sm font-medium text-text-primary">Chat en direct</span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className="flex items-start gap-2">
            <Avatar src={msg.avatar} username={msg.username} size="sm" />
            <div className="min-w-0">
              <span className={clsx('text-xs font-medium', msg.is_moderator ? 'text-accent-red' : 'text-accent-blue')}>
                {msg.username}
              </span>
              <p className="text-sm text-text-primary break-words">{msg.content}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Floating reactions */}
      <div className="flex justify-center gap-2 px-3 py-1.5 border-t border-[rgba(255,255,255,0.08)] shrink-0">
        {reactions.map((reaction) => (
          <button
            key={reaction.label}
            onClick={() => handleReaction(reaction.label, reaction.icon)}
            className="p-1 rounded hover:bg-[rgba(255,255,255,0.08)] transition-colors"
            title={reaction.label}
          >
            <reaction.icon size={16} className="text-text-secondary" />
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 p-2 border-t border-[rgba(255,255,255,0.08)] shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Écrire un message..."
          maxLength={500}
          className="flex-1 bg-[rgba(255,255,255,0.05)] text-text-primary text-sm rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-accent-red placeholder-text-secondary"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="p-1.5 text-accent-red disabled:text-text-secondary transition-colors"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}

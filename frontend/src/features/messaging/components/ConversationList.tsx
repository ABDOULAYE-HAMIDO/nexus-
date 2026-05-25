import { useState, useMemo } from 'react'
import { Avatar } from '@/components/shared/Avatar'
import { clsx } from 'clsx'
import { Search, PenSquare } from 'lucide-react'
import { Conversation } from '../types'

interface ConversationListProps {
  conversations: Conversation[]
  activeId: number | null
  onSelect: (conversation: Conversation) => void
  loading?: boolean
  onNewConversation?: () => void
}

export function ConversationList({ conversations, activeId, onSelect, loading, onNewConversation }: ConversationListProps) {
  const [search, setSearch] = useState('')

  const sorted = useMemo(() => {
    return [...conversations].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
  }, [conversations])

  const filtered = useMemo(() => {
    if (!search.trim()) return sorted
    const q = search.toLowerCase()
    return sorted.filter((conv) =>
      conv.participants.some((p) =>
        p.display_name?.toLowerCase().includes(q) || p.username.toLowerCase().includes(q)
      ) || conv.name?.toLowerCase().includes(q)
    )
  }, [sorted, search])

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-[rgba(255,255,255,0.08)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-display font-bold text-text-primary">Messages</h2>
          <button onClick={onNewConversation} className="p-1.5 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Nouveau message">
            <PenSquare size={16} />
          </button>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une conversation..."
            className="w-full pl-8 pr-3 py-1.5 bg-primary-dark text-sm text-text-primary placeholder-text-secondary rounded-md border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red transition-colors"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 && !loading && (
          <div className="p-4 text-center text-text-secondary text-sm">
            {search ? 'Aucun résultat' : 'Aucune conversation'}
          </div>
        )}
        {filtered.map((conv) => {
          const isGroup = conv.conversation_type === 'group'
          const other = isGroup ? null : conv.participants[0]
          const displayName = isGroup
            ? conv.name || 'Groupe'
            : other?.display_name || other?.username || 'Inconnu'
          const avatarUrl = isGroup ? conv.avatar : other?.avatar_url
          const avatarUsername = isGroup ? displayName : other?.username
          const lastMsg = conv.last_message
          return (
            <button
              key={conv.id}
              onClick={() => onSelect(conv)}
              className={clsx(
                'w-full flex items-center gap-3 p-3 transition-colors text-left',
                conv.id === activeId ? 'bg-accent-red/5' : 'hover:bg-[rgba(255,255,255,0.03)]'
              )}
            >
              <Avatar src={avatarUrl} username={avatarUsername} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-text-primary truncate">
                    {displayName}
                  </span>
                  {lastMsg && (
                    <span className="text-xs text-text-secondary shrink-0">
                      {new Date(lastMsg.created_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
                {lastMsg && (
                  <p className={clsx(
                    'text-sm truncate',
                    conv.unread_count > 0 ? 'text-text-primary font-medium' : 'text-text-secondary'
                  )}>
                    {isGroup && lastMsg.sender_username ? `${lastMsg.sender_username}: ` : ''}{lastMsg.content}
                  </p>
                )}
              </div>
              {conv.unread_count > 0 && (
                <span className="shrink-0 w-5 h-5 rounded-full bg-accent-red text-white text-xs flex items-center justify-center">
                  {conv.unread_count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

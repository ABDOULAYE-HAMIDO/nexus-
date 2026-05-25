import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, AtSign } from 'lucide-react'
import { User } from '@/types/global.types'
import { postService } from '../../services/postService'

interface MentionDropdownProps {
  query: string
  onSelect: (username: string) => void
  onClose: () => void
}

export function MentionDropdown({ query, onSelect, onClose }: MentionDropdownProps) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (query.length < 1) { setUsers([]); return }
    let cancelled = false
    setLoading(true)
    postService.autocompleteUsers(query).then((data) => {
      if (!cancelled) { setUsers(data); setLoading(false); setSelectedIndex(0) }
    }).catch(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [query])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex((prev) => Math.min(prev + 1, users.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex((prev) => Math.max(prev - 1, 0)) }
    if (e.key === 'Enter' && users[selectedIndex]) { e.preventDefault(); onSelect(users[selectedIndex].username) }
    if (e.key === 'Escape') { onClose() }
  }, [users, selectedIndex, onSelect, onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (loading) {
    return (
      <div className="absolute bottom-full left-0 mb-2 z-30 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-3 shadow-xl min-w-[200px]">
        <div className="flex items-center gap-2 text-text-secondary text-sm">
          <Loader2 size={14} className="animate-spin" />
          Recherche...
        </div>
      </div>
    )
  }

  if (users.length === 0) return null

  return (
    <div ref={ref} className="absolute bottom-full left-0 mb-2 z-30 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl min-w-[220px] max-h-48 overflow-y-auto p-1">
      {users.map((user, i) => (
        <button
          key={user.id}
          onClick={() => onSelect(user.username)}
          className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm transition-colors ${
            i === selectedIndex ? 'bg-accent-red/10 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'
          }`}
        >
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent-red to-accent-blue flex items-center justify-center text-[10px] text-white font-semibold shrink-0">
            {user.username[0].toUpperCase()}
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-text-primary">@{user.username}</p>
            {user.display_name && <p className="text-[11px] text-text-secondary">{user.display_name}</p>}
          </div>
          <AtSign size={12} className="text-text-secondary ml-auto shrink-0" />
        </button>
      ))}
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, Menu, X } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNotificationStore } from '@/store/notificationStore'
import { useSidebarStore } from '@/store/sidebarStore'
import { Avatar } from '@/components/shared/Avatar'
import { APP_NAME } from '@/utils/constants'

export default function TopBar() {
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const user = useAuthStore((s) => s.user)
  const unreadCount = useNotificationStore((s) => s.unreadCount)
  const setMobileOpen = useSidebarStore((s) => s.setMobileOpen)
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (q) { navigate(`/search?q=${encodeURIComponent(q)}`); setShowSearch(false); setSearchQuery('') }
  }

  if (showSearch) {
    return (
      <div className="lg:hidden fixed inset-0 z-50 bg-[var(--bg-primary)]">
        <form onSubmit={handleSearch} className="flex items-center gap-3 px-4 h-14 border-b border-[color:var(--border-color)]">
          <button type="button" aria-label="Fermer la recherche" onClick={() => setShowSearch(false)}><X size={20} className="text-text-secondary" /></button>
          <input
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher..."
            className="flex-1 bg-transparent text-text-primary placeholder-text-secondary text-sm focus:outline-none"
          />
          <button type="submit" className="text-sm text-accent-red font-medium">OK</button>
        </form>
        <div className="p-4 text-center text-sm text-text-secondary">
          {searchQuery.length >= 2 ? 'Appuyez sur OK pour rechercher' : 'Tapez au moins 2 caractères'}
        </div>
      </div>
    )
  }

  return (
    <div className="lg:hidden flex items-center justify-between h-14 px-4 border-b border-[color:var(--border-color)] bg-[var(--bg-card)] shrink-0">
      <div className="flex items-center gap-2">
        <button aria-label="Ouvrir le menu" onClick={() => setMobileOpen(true)} className="p-1 text-text-secondary"><Menu size={20} /></button>
        <button onClick={() => navigate('/')} className="flex items-center gap-1.5">
          <div className="w-7 h-7 rounded-md bg-accent-red flex items-center justify-center">
            <span className="text-white font-bold text-xs">N</span>
          </div>
          <span className="text-sm font-display font-bold text-gold">{APP_NAME}</span>
        </button>
      </div>
      <div className="flex items-center gap-3">
        <button aria-label="Rechercher" onClick={() => setShowSearch(true)} className="p-1 text-text-secondary"><Search size={18} /></button>
        <button aria-label="Notifications" onClick={() => navigate('/notifications')} className="relative p-1 text-text-secondary">
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-accent-red text-white text-[9px] font-bold flex items-center justify-center">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>
        {user && (
          <button aria-label="Mon profil" onClick={() => navigate(`/profile/${user.username}`)}>
            <Avatar src={user.avatar_url} username={user.username} size="xs" />
          </button>
        )}
      </div>
    </div>
  )
}

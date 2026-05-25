import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home, Compass, Users, Briefcase, BookOpen, Bell, MessageCircle, Calendar,
  Search, Moon, Sun, ChevronLeft, MoreHorizontal, LogOut, Settings, HelpCircle, User, Shield,
} from 'lucide-react'
import { clsx } from 'clsx'
import { APP_NAME } from '@/utils/constants'
import { useSidebarStore } from '@/store/sidebarStore'
import { useAuthStore } from '@/store/authStore'
import { useNotificationStore } from '@/store/notificationStore'
import { useCommunityStore } from '@/features/communities/store/communityStore'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'
import { Avatar } from '@/components/shared/Avatar'

const mainNav = [
  { to: '/', icon: Home, label: 'Accueil' },
  { to: '/explore', icon: Compass, label: 'Explorer' },
  { to: '/communities', icon: Users, label: 'Communautés' },
  { to: '/opportunities', icon: Briefcase, label: 'Opportunités' },
  { to: '/academy', icon: BookOpen, label: 'Académie' },
  { to: '/live', icon: Calendar, label: 'Événements' },
]

const bottomNav = [
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/messages', icon: MessageCircle, label: 'Messages' },
]

function NavItem({ item, collapsed }: { item: typeof mainNav[number]; collapsed: boolean }) {
  const unreadNotifications = useNotificationStore((s) => s.unreadCount)
  const hasBadge = item.to === '/notifications' && unreadNotifications > 0

  const common = (isActive: boolean) =>
    clsx(
      'flex items-center transition-colors relative',
      collapsed
        ? 'justify-center p-2.5 rounded-md'
        : 'gap-3 px-3 py-2.5 rounded-md text-sm font-medium',
      isActive
        ? 'bg-accent-red/10 text-accent-red'
        : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'
    )

  if (collapsed) {
    return (
      <NavLink to={item.to} className={({ isActive }) => common(isActive)} title={item.label}>
        <item.icon size={20} />
        {hasBadge && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent-red" />}
      </NavLink>
    )
  }

  return (
    <NavLink to={item.to} className={({ isActive }) => common(isActive)}>
      <item.icon size={20} />
      <span>{item.label}</span>
      {hasBadge && (
        <span className="ml-auto bg-accent-red text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-tight">
          {unreadNotifications > 9 ? '9+' : unreadNotifications}
        </span>
      )}
    </NavLink>
  )
}

export default function Sidebar() {
  const { collapsed, toggle, mobileOpen, setMobileOpen } = useSidebarStore()
  const user = useAuthStore((s) => s.user)
  const { theme, toggleTheme } = useTheme()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showSearch, setShowSearch] = useState(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    clsx(
      'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
      isActive
        ? 'bg-accent-red/10 text-accent-red'
        : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'
    )

  const linkClassCollapsed = ({ isActive }: { isActive: boolean }) =>
    clsx(
      'flex items-center justify-center p-2.5 rounded-md text-sm font-medium transition-colors',
      isActive
        ? 'bg-accent-red/10 text-accent-red'
        : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'
    )

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        onClick={(e) => {
          if (mobileOpen && (e.target as HTMLElement).closest('a')) setMobileOpen(false)
        }}
        className={clsx(
          'bg-[var(--bg-card)] border-r border-[color:var(--border-color)] flex flex-col shrink-0 transition-all duration-300',
          // Desktop: always visible as flex item
          'lg:flex lg:h-screen lg:static lg:z-auto lg:translate-x-0',
          collapsed ? 'lg:w-[72px]' : 'lg:w-[260px]',
          // Mobile: fixed drawer overlay
          'fixed inset-y-0 left-0 z-50 w-[80%] max-w-[300px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className={clsx('flex items-center h-16 shrink-0', collapsed ? 'justify-center' : 'px-5')}>
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-red flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            {!collapsed && <span className="text-lg font-display font-bold text-gold truncate">{APP_NAME}</span>}
          </button>
          {!collapsed && (
            <button aria-label="Réduire le menu" onClick={toggle} className="ml-auto p-1 text-text-secondary hover:text-text-primary">
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {/* Search */}
        <div className={clsx('px-3 mb-2', collapsed && 'flex justify-center')}>
          <button
            onClick={() => setShowSearch(true)}
            className={clsx(
              'flex items-center gap-3 text-text-secondary hover:text-text-primary transition-colors rounded-md border border-[color:var(--border-color)]',
            collapsed ? 'p-2.5 justify-center w-10' : 'px-3 py-2 w-full'
          )}
          aria-label="Rechercher"
        >
          <Search size={18} />
          {!collapsed && <span className="text-sm">Rechercher...</span>}
        </button>
        </div>

        {/* Separator */}
        <div className="mx-3 border-t border-[rgba(255,255,255,0.08)]" />

        {/* Main nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {mainNav.map((item) => (
            collapsed ? (
              <NavLink key={item.to} to={item.to} className={linkClassCollapsed} title={item.label}>
                <item.icon size={20} />
              </NavLink>
            ) : (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            )
          ))}
        </nav>

        {/* Favorite communities */}
        <FavoriteCommunities collapsed={collapsed} />

        {/* Separator */}
        <div className="mx-3 border-t border-[rgba(255,255,255,0.08)]" />

        {/* Bottom nav: notifications + messages */}
        <div className={clsx('px-3 py-2 space-y-0.5', collapsed && 'flex flex-col items-center')}>
          <NavItem item={bottomNav[0]} collapsed={collapsed} />
          <NavItem item={bottomNav[1]} collapsed={collapsed} />
        </div>

        {/* Separator */}
        <div className="mx-3 border-t border-[rgba(255,255,255,0.08)]" />

        {/* Bottom section */}
        <div className={clsx('p-3', collapsed && 'flex flex-col items-center gap-2')}>
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className={clsx(
              'flex items-center gap-3 rounded-md transition-colors text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]',
              collapsed ? 'p-2.5 justify-center w-10' : 'px-3 py-2 w-full'
            )}
            aria-label="Changer le thème"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && <span className="text-sm">{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</span>}
          </button>

          {/* User section */}
          {user && (
            collapsed ? (
              <NavLink to={`/profile/${user.username}`} className={linkClassCollapsed} title={user.display_name || user.username}>
                <Avatar src={user.avatar_url} username={user.username} size="sm" />
              </NavLink>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                >
                  <Avatar src={user.avatar_url} username={user.username} size="sm" />
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-medium text-text-primary truncate">{user.display_name || user.username}</p>
                    <p className="text-xs text-text-secondary truncate">@{user.username}</p>
                  </div>
                  <MoreHorizontal size={16} className="text-text-secondary shrink-0" />
                </button>
                {showUserMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                    <div className="absolute bottom-full left-3 mb-1 w-48 bg-[var(--bg-card)] border border-[color:var(--border-color)] rounded-lg shadow-xl z-20 py-1">
                      <button onClick={() => { navigate(`/profile/${user.username}`); setShowUserMenu(false) }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-[rgba(255,255,255,0.05)]">
                        <User size={16} /> Profil
                      </button>
                      <button onClick={() => { navigate('/settings'); setShowUserMenu(false) }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-[rgba(255,255,255,0.05)]">
                        <Settings size={16} /> Paramètres
                      </button>
                      {user?.is_staff && (
                        <button onClick={() => { navigate('/moderation'); setShowUserMenu(false) }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-accent-orange hover:bg-[rgba(255,255,255,0.05)]">
                          <Shield size={16} /> Modération
                        </button>
                      )}
                      <button onClick={() => { navigate('/help'); setShowUserMenu(false) }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-[rgba(255,255,255,0.05)]">
                        <HelpCircle size={16} /> Aide
                      </button>
                      <div className="border-t border-[color:var(--border-color)] my-1" />
                      <button onClick={() => { logout(); setShowUserMenu(false) }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-[rgba(255,255,255,0.05)]">
                        <LogOut size={16} /> Déconnexion
                      </button>
                    </div>
                  </>
                )}
              </div>
            )
          )}
        </div>
      </aside>

      {/* Search Modal */}
      {showSearch && (
        <SearchModal onClose={() => setShowSearch(false)} />
      )}
    </>
  )
}

function FavoriteCommunities({ collapsed }: { collapsed: boolean }) {
  const communities = useCommunityStore((s) => s.communities)
  const navigate = useNavigate()

  if (collapsed) {
    if (communities.length === 0) return null
    return (
      <div className="px-3 py-2 flex flex-col items-center gap-1">
        {communities.slice(0, 3).map((c) => (
          <button key={c.id} onClick={() => navigate(`/communities/${c.slug}`)} title={c.name} className="p-1 rounded-md hover:bg-[rgba(255,255,255,0.05)]">
            {c.avatar ? (
              <img src={c.avatar} alt={c.name} className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-accent-blue flex items-center justify-center text-white text-[10px] font-bold">{c.name.charAt(0).toUpperCase()}</div>
            )}
          </button>
        ))}
      </div>
    )
  }

  if (communities.length === 0) return null

  return (
    <div className="px-3 py-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">Communautés</span>
        <button onClick={() => navigate('/communities')} className="text-[11px] text-accent-red hover:underline">Voir tout</button>
      </div>
      <div className="space-y-0.5">
        {communities.slice(0, 5).map((c) => (
          <button
            key={c.id}
            onClick={() => navigate(`/communities/${c.slug}`)}
            className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors"
          >
            {c.avatar ? (
              <img src={c.avatar} alt={c.name} className="w-6 h-6 rounded-full object-cover" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-accent-blue flex items-center justify-center text-white text-[9px] font-bold">{c.name.charAt(0).toUpperCase()}</div>
            )}
            <span className="text-sm text-text-primary truncate">{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function SearchModal({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className="fixed inset-0 bg-black/60" />
      <div className="relative w-full max-w-xl bg-[var(--bg-card)] rounded-xl border border-[color:var(--border-color)] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit} className="flex items-center gap-3 px-4 py-3 border-b border-[color:var(--border-color)]">
          <Search size={20} className="text-text-secondary shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher des publications, utilisateurs, communautés..."
            className="flex-1 bg-transparent text-text-primary placeholder-text-secondary text-sm focus:outline-none"
          />
          <button type="button" onClick={onClose} className="text-xs text-text-secondary hover:text-text-primary">Échap</button>
        </form>
        <div className="p-4 text-center text-sm text-text-secondary">
          {query.length >= 2 ? 'Appuyez sur Entrée pour rechercher' : 'Tapez au moins 2 caractères'}
        </div>
      </div>
    </div>
  )
}

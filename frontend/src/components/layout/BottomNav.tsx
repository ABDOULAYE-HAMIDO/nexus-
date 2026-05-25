import { NavLink, useNavigate } from 'react-router-dom'
import { Home, Compass, Users, User, Plus } from 'lucide-react'
import { clsx } from 'clsx'
import { useAuthStore } from '@/store/authStore'

const items = [
  { to: '/', icon: Home, label: 'Accueil' },
  { to: '/explore', icon: Compass, label: 'Explorer' },
  { to: '/communities', icon: Users, label: 'Communautés' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const profilePath = user?.username ? `/profile/${user.username}` : '/profile'

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-[60px] bg-[var(--bg-card)] border-t border-[color:var(--border-color)] flex items-center justify-around z-40 px-2">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center justify-center gap-0.5 w-12 h-full transition-colors relative',
              isActive ? 'text-accent-red' : 'text-text-secondary'
            )
          }
        >
          {({ isActive }) => (
            <>
              <item.icon size={20} />
              <span className="text-[10px]">{item.label}</span>
              {isActive && <span className="absolute -top-0.5 w-1 h-1 rounded-full bg-accent-red" />}
            </>
          )}
        </NavLink>
      ))}

      <button
        onClick={() => navigate('/compose')}
        className="flex items-center justify-center w-14 h-14 rounded-full bg-accent-red text-white shadow-lg -mt-4 hover:bg-[#d63a52] transition-colors active:scale-95"
        title="Publier"
      >
        <Plus size={24} />
      </button>

      <NavLink
        to={profilePath}
        className={({ isActive }) =>
          clsx(
            'flex flex-col items-center justify-center gap-0.5 w-12 h-full transition-colors relative',
            isActive ? 'text-accent-red' : 'text-text-secondary'
          )
        }
      >
        {({ isActive }) => (
          <>
            <User size={20} />
            <span className="text-[10px]">Profil</span>
            {isActive && <span className="absolute -top-0.5 w-1 h-1 rounded-full bg-accent-red" />}
          </>
        )}
      </NavLink>
    </nav>
  )
}

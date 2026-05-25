import { useLocation, Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

const labels: Record<string, string> = {
  '': 'Accueil',
  'explore': 'Explorer',
  'communities': 'Communautés',
  'opportunities': 'Opportunités',
  'academy': 'Académie',
  'live': 'Événements',
  'notifications': 'Notifications',
  'messages': 'Messages',
  'premium': 'Premium',
  'search': 'Recherche',
  'settings': 'Paramètres',
}

export default function Breadcrumbs() {
  const { pathname } = useLocation()
  if (pathname === '/') return null

  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 1) {
    const label = labels[segments[0]] || segments[0]
    return (
      <nav className="flex items-center gap-1 text-xs text-text-secondary mb-3 px-1" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-text-primary transition-colors"><Home size={14} /></Link>
        <ChevronRight size={12} />
        <span className="text-text-primary font-medium capitalize">{label}</span>
      </nav>
    )
  }

  const crumbs = segments.map((seg, i) => ({
    label: labels[seg] || seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' '),
    path: '/' + segments.slice(0, i + 1).join('/'),
    isLast: i === segments.length - 1,
  }))

  return (
    <nav className="flex items-center gap-1 text-xs text-text-secondary mb-3 px-1" aria-label="Breadcrumb">
      <Link to="/" className="hover:text-text-primary transition-colors"><Home size={14} /></Link>
      <ChevronRight size={12} />
      {crumbs.map((crumb) => (
        <span key={crumb.path} className="flex items-center gap-1">
          {crumb.isLast ? (
            <span className="text-text-primary font-medium capitalize">{crumb.label}</span>
          ) : (
            <>
              <Link to={crumb.path} className="hover:text-text-primary transition-colors capitalize">{crumb.label}</Link>
              <ChevronRight size={12} />
            </>
          )}
        </span>
      ))}
    </nav>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

export default function Header() {
  const [query, setQuery] = useState('')
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="h-16 bg-secondary-dark border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between px-6 shrink-0">
      <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher des publications, utilisateurs, communautés..."
          className="w-full pl-10 pr-4 py-2 bg-primary-dark border border-[rgba(255,255,255,0.08)] rounded-md text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-red transition-colors"
        />
      </form>
      <button
        onClick={toggleTheme}
        className="ml-4 p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)] transition-colors"
        aria-label="Changer le thème"
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </header>
  )
}

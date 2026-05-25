import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrendingUp, Users, Sparkles, ChevronRight, Building2 } from 'lucide-react'
import { searchService } from '@/features/search/services/searchService'
import { aiService } from '@/features/ai/services/aiService'
import { useCommunityStore } from '@/features/communities/store/communityStore'
import { Avatar } from '@/components/shared/Avatar'
import type { RecommendedUser } from '@/features/ai/types'

interface TrendingItem {
  hashtag: string
  count: number
}

export default function RightPanel() {
  const [trending, setTrending] = useState<TrendingItem[]>([])
  const [suggestions, setSuggestions] = useState<RecommendedUser[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    searchService.getTrending().then(setTrending).catch(() => {})
    aiService.getRecommendedUsers().then((data) => {
      const users = Array.isArray(data) ? data : data.results
      setSuggestions(users || [])
    }).catch(() => {})
  }, [])

  return (
    <aside className="hidden lg:block w-[280px] shrink-0 h-screen overflow-y-auto border-l border-[color:var(--border-color)] bg-[var(--bg-card)] py-4 px-3 space-y-4">
      {/* Trending */}
      <section>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-2 px-1">
          <TrendingUp size={16} className="text-accent-red" />
          Tendances
        </h3>
        {trending.length > 0 ? (
          <div className="space-y-1">
            {trending.slice(0, 5).map((item) => (
              <button
                key={item.hashtag}
                onClick={() => navigate(`/search?q=${encodeURIComponent(item.hashtag)}`)}
                className="flex items-center justify-between w-full px-2 py-2 rounded-md hover:bg-[rgba(255,255,255,0.05)] text-left transition-colors"
              >
                <span className="text-sm text-text-primary font-medium">#{item.hashtag}</span>
                <span className="text-xs text-text-secondary">{item.count}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-secondary px-2">Aucune tendance pour le moment</p>
        )}
      </section>

      {/* Suggested users */}
      <div className="border-t border-[rgba(255,255,255,0.08)] pt-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-2 px-1">
          <Users size={16} className="text-accent-blue" />
          Suggestions
        </h3>
        {suggestions.length > 0 ? (
          <div className="space-y-1">
            {suggestions.slice(0, 3).map((user) => (
              <button
                key={user.id}
                onClick={() => navigate(`/profile/${user.username}`)}
                className="flex items-center gap-2 w-full px-2 py-2 rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors"
              >
                <Avatar src={user.avatar_url} username={user.username} size="sm" />
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-sm font-medium text-text-primary truncate">{user.display_name || user.username}</p>
                  <p className="text-xs text-text-secondary truncate">@{user.username}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-secondary px-2">Aucune suggestion</p>
        )}
      </div>

      {/* Communities */}
      <div className="border-t border-[rgba(255,255,255,0.08)] pt-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-2 px-1">
          <Building2 size={16} className="text-gold" />
          Communautés
        </h3>
        <CommunitiesWidget />
      </div>

      {/* Premium CTA */}
      <div className="border-t border-[rgba(255,255,255,0.08)] pt-3">
        <div className="bg-gradient-to-br from-gold/10 to-accent-red/10 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={16} className="text-gold" />
            <h3 className="text-sm font-semibold text-gold">Premium</h3>
          </div>
          <p className="text-xs text-text-secondary mb-2">
            Accédez à du contenu exclusif, analyses approfondies et réseau d'experts.
          </p>
          <button
            onClick={() => navigate('/premium')}
            className="flex items-center gap-1 text-xs font-medium text-accent-red hover:underline"
          >
            Découvrir <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {/* Legal */}
      <div className="border-t border-[rgba(255,255,255,0.08)] pt-3">
        <div className="flex flex-wrap gap-x-3 gap-y-1 px-1">
          <span className="text-[11px] text-text-secondary cursor-pointer hover:text-text-primary transition-colors" onClick={() => navigate('/cgu')}>CGU</span>
          <span className="text-[11px] text-text-secondary cursor-pointer hover:text-text-primary transition-colors" onClick={() => navigate('/privacy')}>Confidentialité</span>
          <span className="text-[11px] text-text-secondary cursor-pointer hover:text-text-primary transition-colors" onClick={() => navigate('/cookies')}>Cookies</span>
          <span className="text-[11px] text-text-secondary cursor-pointer hover:text-text-primary transition-colors" onClick={() => navigate('/legal')}>Mentions légales</span>
          <span className="text-[11px] text-text-secondary cursor-pointer hover:text-text-primary transition-colors" onClick={() => navigate('/about')}>À propos</span>
        </div>
        <p className="text-[10px] text-text-secondary mt-2 px-1">&copy; {new Date().getFullYear()} Nexus Intellectuel. Tous droits réservés.</p>
      </div>
    </aside>
  )
}

function CommunitiesWidget() {
  const communities = useCommunityStore((s) => s.communities)
  const navigate = useNavigate()

  if (communities.length === 0) {
    return (
      <div className="px-1">
        <p className="text-xs text-text-secondary">Rejoignez des communautés pour les voir apparaître ici.</p>
        <button onClick={() => navigate('/communities')} className="text-xs text-accent-red hover:underline mt-1">Explorer les communautés</button>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {communities.slice(0, 3).map((c) => (
        <button
          key={c.id}
          onClick={() => navigate(`/communities/${c.slug}`)}
          className="flex items-center gap-2 w-full px-2 py-2 rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors"
        >
          {c.avatar ? (
            <img src={c.avatar} alt={c.name} className="w-7 h-7 rounded-full object-cover" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-accent-blue flex items-center justify-center text-white text-[10px] font-bold">{c.name.charAt(0).toUpperCase()}</div>
          )}
          <div className="min-w-0 flex-1 text-left">
            <p className="text-sm font-medium text-text-primary truncate">{c.name}</p>
            <p className="text-xs text-text-secondary">{c.members_count} membres</p>
          </div>
        </button>
      ))}
      {communities.length > 3 && (
        <button onClick={() => navigate('/communities')} className="text-xs text-accent-red hover:underline px-2">Voir tout</button>
      )}
    </div>
  )
}

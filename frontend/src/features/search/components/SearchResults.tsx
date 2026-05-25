import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { Hash, Calendar } from 'lucide-react'
import { SearchResults as SearchResultsType } from '../types'
import { Avatar } from '@/components/shared/Avatar'
import { CommunityCard } from '@/features/communities/components/CommunityCard'
import { PostCard } from '@/features/posts/components/PostCard'

interface SearchResultsProps {
  results: SearchResultsType | null
  loading?: boolean
  query: string
}

export function SearchResultsList({ results, loading, query }: SearchResultsProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-6 h-6 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!query) {
    return (
      <div className="text-center py-12 text-text-secondary text-sm">
        Utilisez la barre de recherche pour trouver des personnes, publications et plus
      </div>
    )
  }

  if (!results || results.total_count === 0) {
    return (
      <div className="text-center py-12 text-text-secondary text-sm">
        Aucun résultat pour "{query}"
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {results.users.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-text-secondary mb-3">Personnes</h3>
          <div className="space-y-2">
            {results.users.map((person) => (
              <Link
                key={person.id}
                to={`/profile/${person.username}`}
                className="flex items-center gap-3 p-3 bg-secondary-dark rounded-lg hover:bg-[rgba(255,255,255,0.03)] transition-colors"
              >
                <Avatar src={person.avatar_url} username={person.username} size="md" />
                <div>
                  <p className="text-sm font-medium text-text-primary">{person.display_name || person.username}</p>
                  {person.headline && <p className="text-xs text-text-secondary">{person.headline}</p>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {results.communities.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-text-secondary mb-3">Communautés</h3>
          <div className="space-y-2">
            {results.communities.map((community) => (
              <CommunityCard key={community.id} community={community} />
            ))}
          </div>
        </section>
      )}
      {results.posts.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-text-secondary mb-3">Publications</h3>
          <div className="space-y-3">
            {results.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}
      {results.tags && results.tags.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-1">
            <Hash size={14} /> Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {results.tags.map((t) => (
              <span key={t.tag} className="px-3 py-1.5 bg-primary-dark text-text-primary rounded-full text-sm border border-[rgba(255,255,255,0.08)]">
                #{t.tag}
              </span>
            ))}
          </div>
        </section>
      )}
      {results.events && results.events.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-1">
            <Calendar size={14} /> Événements
          </h3>
          <div className="space-y-2">
            {results.events.map((event) => (
              <Link
                key={event.id}
                to={`/live/room/${event.id}`}
                className="flex items-center gap-3 p-3 bg-secondary-dark rounded-lg hover:bg-[rgba(255,255,255,0.03)] transition-colors"
              >
                <Avatar src={event.host_avatar} username={event.host_name} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{event.name}</p>
                  <p className="text-xs text-text-secondary truncate">{event.description}</p>
                  {event.scheduled_at && (
                    <p className="text-xs text-accent-red mt-0.5">
                      {new Date(event.scheduled_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
                <span className={clsx(
                  'text-xs px-2 py-0.5 rounded-full',
                  event.status === 'active' ? 'bg-green-500/20 text-green-400' :
                  event.status === 'scheduled' ? 'bg-blue-500/20 text-blue-400' : 'bg-text-secondary/20 text-text-secondary'
                )}>
                  {event.status === 'active' ? 'En cours' : event.status === 'scheduled' ? 'Planifié' : 'Terminé'}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

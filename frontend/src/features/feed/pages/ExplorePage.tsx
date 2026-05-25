import { Link } from 'react-router-dom'
import { SearchBar } from '@/features/search/components/SearchBar'
import { useRecommendedUsers, useRecommendedPosts } from '@/features/ai/hooks/useRecommendations'
import { Avatar } from '@/components/shared/Avatar'
import { PostCard } from '@/features/posts/components/PostCard'
import { Compass, Users, FileText } from 'lucide-react'
import { useState } from 'react'
import { PageLoading } from '@/components/ui/PageLoading'
import { ErrorState } from '@/components/ui/ErrorState'

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const { data: recommendedUsers, isLoading: loadingUsers, isError: errorUsers } = useRecommendedUsers()
  const { data: recommendedPosts, isLoading: loadingPosts, isError: errorPosts } = useRecommendedPosts()

  const handleSearch = () => {
    if (searchQuery.trim().length >= 2) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`
    }
  }

  const isLoading = loadingUsers || loadingPosts

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onSubmit={handleSearch}
        placeholder="Explorer..."
      />
      <div className="flex items-center gap-3">
        <Compass size={24} className="text-accent-red" />
        <h1 className="text-2xl font-display font-bold text-text-primary">Explorer</h1>
      </div>
      {isLoading ? (
        <PageLoading />
      ) : errorUsers || errorPosts ? (
        <ErrorState title="Erreur de chargement" message="Impossible de charger les recommandations." />
      ) : (
        <>
          {recommendedUsers?.results && recommendedUsers.results.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-3">
                <Users size={16} /> Recommandé pour vous
              </h2>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {recommendedUsers.results.map((user) => (
                  <Link
                    key={user.id}
                    to={`/profile/${user.username}`}
                    className="shrink-0 flex flex-col items-center gap-1 p-3 bg-secondary-dark rounded-xl hover:bg-[rgba(255,255,255,0.03)] transition-colors"
                  >
                    <Avatar src={user.avatar_url} username={user.username} size="md" />
                    <span className="text-xs text-text-secondary truncate max-w-20">{user.display_name || user.username}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {recommendedPosts?.results && recommendedPosts.results.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-3">
                <FileText size={16} /> Publications suggérées
              </h2>
              <div className="space-y-3">
                {recommendedPosts.results.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )}
          {(!recommendedPosts?.results || recommendedPosts.results.length === 0) &&
           (!recommendedUsers?.results || recommendedUsers.results.length === 0) && (
            <p className="text-text-secondary text-sm text-center py-8">Découvrez du contenu autour de vous</p>
          )}
        </>
      )}
    </div>
  )
}

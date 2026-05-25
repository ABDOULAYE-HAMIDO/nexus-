import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { profileService } from '../services/profileService'
import { Avatar } from '@/components/shared/Avatar'
import { ArrowLeft, Loader2 } from 'lucide-react'

export default function FollowingListPage() {
  const { username } = useParams<{ username: string }>()

  const { data, isLoading } = useQuery({
    queryKey: ['following', username],
    queryFn: () => profileService.getFollowing(username || ''),
    enabled: !!username,
  })

  const following = data?.results ?? data ?? []

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Link to={`/profile/${username}`} className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
        <ArrowLeft size={16} /> Retour au profil
      </Link>
      <h1 className="text-xl font-bold text-text-primary px-1">Abonnements</h1>
      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-text-secondary" size={24} /></div>
      ) : following.length === 0 ? (
        <p className="text-center text-text-secondary py-8">Ne suit personne pour le moment.</p>
      ) : (
        <div className="space-y-1">
          {following.map((u: { id: number; username: string; display_name: string; avatar_url: string | null }) => (
            <Link key={u.id} to={`/profile/${u.username}`} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[rgba(255,255,255,0.04)] transition-colors">
              <Avatar src={u.avatar_url} username={u.username} size="sm" />
              <div>
                <p className="text-sm font-medium text-text-primary">{u.display_name || u.username}</p>
                <p className="text-xs text-text-secondary">@{u.username}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

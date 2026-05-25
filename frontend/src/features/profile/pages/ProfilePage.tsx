import { useParams, useNavigate } from 'react-router-dom'
import { ProfileHeader } from '../components/ProfileHeader'
import { ProfileStats } from '../components/ProfileStats'
import { ProfileTabs, ProfileTab } from '../components/ProfileTabs'
import { useProfile, useFollowUser, useProfileStats } from '../hooks/useProfile'
import { useAuthStore } from '@/store/authStore'
import { useState } from 'react'
import { Image, FileText, Heart, Users, BookOpen } from 'lucide-react'

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>()
  const currentUser = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts')
  const { data: profile, isLoading } = useProfile(username || '')
  const { data: stats, isLoading: statsLoading } = useProfileStats(username || '')
  const followMutation = useFollowUser()

  const isOwnProfile = currentUser?.username === username

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="h-48 bg-secondary-dark rounded-xl animate-pulse" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="p-6 text-center text-text-secondary">
        Profil introuvable
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onFollow={() => followMutation.mutate({ username: profile.user.username, action: profile.user.is_followed_by_me ? 'unfollow' : 'follow' })}
        onEdit={() => navigate(`/profile/${username}/edit`)}
        onMessage={() => navigate(`/messages?user=${profile.user.id}`)}
      />
      <ProfileStats stats={stats ?? null} isLoading={statsLoading} />
      <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="px-6 pb-6">
        {activeTab === 'posts' && (
          <div className="text-center text-text-secondary py-8 text-sm space-y-3">
            <BookOpen size={32} className="mx-auto opacity-50" />
            <p>{isOwnProfile ? 'Vos' : 'Ses'} publications apparaîtront ici.</p>
            <p className="text-xs">{(stats?.total_posts ?? profile.posts_count)} publication{(stats?.total_posts ?? profile.posts_count) > 1 ? 's' : ''} au total</p>
          </div>
        )}
        {activeTab === 'media' && (
          <div className="text-center text-text-secondary py-8 text-sm space-y-3">
            <Image size={32} className="mx-auto opacity-50" />
            <p>Photos et vidéos partagées par {isOwnProfile ? 'vous' : profile.user.display_name}.</p>
          </div>
        )}
        {activeTab === 'articles' && (
          <div className="text-center text-text-secondary py-8 text-sm space-y-3">
            <FileText size={32} className="mx-auto opacity-50" />
            <p>Articles longs écrits par {isOwnProfile ? 'vous' : profile.user.display_name}.</p>
            {isOwnProfile && <p className="text-xs">Publiez un article depuis le bouton + en bas.</p>}
          </div>
        )}
        {activeTab === 'likes' && (
          <div className="text-center text-text-secondary py-8 text-sm space-y-3">
            <Heart size={32} className="mx-auto opacity-50" />
            <p>Publications aimées par {isOwnProfile ? 'vous' : profile.user.display_name}.</p>
            {!profile.activity_visibility?.startsWith('public') && !isOwnProfile && (
              <p className="text-xs text-accent-red">Cette section peut être masquée par l'utilisateur.</p>
            )}
          </div>
        )}
        {activeTab === 'communities' && (
          <div className="text-center text-text-secondary py-8 text-sm space-y-3">
            <Users size={32} className="mx-auto opacity-50" />
            <p>Communautés dont {isOwnProfile ? 'vous êtes' : `${profile.user.display_name} est`} membre.</p>
            {isOwnProfile && <p className="text-xs">Rejoignez des communautés depuis la page Communautés.</p>}
          </div>
        )}
        {activeTab === 'about' && (
          <div className="space-y-4">
            {profile.bio_long && (
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-1">À propos</h3>
                <p className="text-sm text-text-secondary whitespace-pre-wrap">{profile.bio_long}</p>
              </div>
            )}
            {profile.expertise_domains.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-1">Domaines d'expertise</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.expertise_domains.map((d) => (
                    <span key={d} className="text-xs px-2 py-1 bg-accent-blue/20 text-accent-blue rounded-full">{d}</span>
                  ))}
                </div>
              </div>
            )}
            {profile.skills.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-1">Compétences</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((s) => (
                    <span key={s} className="text-xs px-2 py-1 bg-secondary-dark text-text-secondary rounded-full border border-[rgba(255,255,255,0.08)]">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {profile.educations.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-1">Formation</h3>
                <div className="space-y-2">
                  {profile.educations.map((edu, i) => (
                    <div key={i} className="bg-secondary-dark rounded-lg p-3 border border-[rgba(255,255,255,0.08)]">
                      <p className="text-sm font-medium text-text-primary">{edu.degree} en {edu.field}</p>
                      <p className="text-xs text-text-secondary">{edu.school} • {edu.start_year}{edu.end_year ? ` - ${edu.end_year}` : ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {profile.experiences.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-text-primary mb-1">Expérience</h3>
                <div className="space-y-2">
                  {profile.experiences.map((exp, i) => (
                    <div key={i} className="bg-secondary-dark rounded-lg p-3 border border-[rgba(255,255,255,0.08)]">
                      <p className="text-sm font-medium text-text-primary">{exp.title}</p>
                      <p className="text-xs text-text-secondary">{exp.company} • {exp.start_date}{exp.is_current ? ' - Présent' : exp.end_date ? ` - ${exp.end_date}` : ''}</p>
                      {exp.description && <p className="text-xs text-text-secondary mt-1">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {profile.educations.length === 0 && profile.experiences.length === 0 && !profile.bio_long && profile.skills.length === 0 && (
              <div className="text-center text-text-secondary py-8 text-sm space-y-3">
                <BookOpen size={32} className="mx-auto opacity-50" />
                <p>{isOwnProfile ? 'Complétez votre profil dans les paramètres.' : 'Aucune information disponible.'}</p>
                {isOwnProfile && (
                  <button onClick={() => navigate(`/profile/${username}/edit`)} className="text-accent-red hover:underline text-xs">
                    Modifier le profil
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CommunityHeader } from '../components/CommunityHeader'
import { useCommunity, useJoinCommunity } from '../hooks/useCommunities'
import { ArrowLeft } from 'lucide-react'
import { clsx } from 'clsx'
import { CommunityDetail } from '../types'

const tabs = ['Feed', 'Discussions', 'Membres', 'À propos', 'Administration'] as const
type Tab = (typeof tabs)[number]

function MemberList({ community }: { community: CommunityDetail }) {
  const roleColors: Record<string, string> = {
    creator: 'text-gold',
    admin: 'text-accent-red',
    moderator: 'text-accent-blue',
    member: 'text-text-secondary',
  }
  const roleLabels: Record<string, string> = {
    creator: 'Créateur',
    admin: 'Admin',
    moderator: 'Modérateur',
    member: 'Membre',
  }

  return (
    <div className="space-y-3">
      {community.members.map((member) => (
        <Link
          key={member.id}
          to={`/profile/${member.username}`}
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-[rgba(255,255,255,0.03)] transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-primary-dark flex items-center justify-center text-sm text-text-secondary">
            {member.display_name?.charAt(0)?.toUpperCase() || member.username.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">{member.display_name || member.username}</p>
            <p className={clsx('text-xs', roleColors[member.role] || 'text-text-secondary')}>
              {roleLabels[member.role] || member.role}
            </p>
          </div>
        </Link>
      ))}
    </div>
  )
}

function AboutSection({ community }: { community: CommunityDetail }) {
  return (
    <div className="space-y-4">
      {community.description_long && (
        <div className="bg-secondary-dark rounded-xl p-6 border border-[rgba(255,255,255,0.08)]">
          <h3 className="text-sm font-medium text-text-primary mb-1">Description</h3>
          <p className="text-sm text-text-secondary whitespace-pre-wrap">{community.description_long}</p>
        </div>
      )}
      <div className="bg-secondary-dark rounded-xl p-6 border border-[rgba(255,255,255,0.08)]">
        <h3 className="text-sm font-medium text-text-primary mb-1">Informations</h3>
        <p className="text-sm text-text-secondary">Créée le {new Date(community.created_at).toLocaleDateString()}</p>
        <p className="text-sm text-text-secondary">{community.members_count} membre{community.members_count > 1 ? 's' : ''}</p>
        <p className="text-sm text-text-secondary">{community.posts_count} publication{community.posts_count > 1 ? 's' : ''}</p>
      </div>
    </div>
  )
}

function AdminSection({ community }: { community: CommunityDetail }) {
  if (!community.is_admin) return null
  return (
    <div className="bg-secondary-dark rounded-xl p-6 border border-[rgba(255,255,255,0.08)]">
      <h3 className="text-sm font-medium text-text-primary mb-2">Administration</h3>
      <p className="text-sm text-text-secondary">Paramètres de la communauté accessibles uniquement aux admins.</p>
    </div>
  )
}

export default function CommunityDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: community, isLoading } = useCommunity(slug || '')
  const joinCommunity = useJoinCommunity()
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('Feed')
  const [notificationLevel, setNotificationLevel] = useState<string>('important')

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!community) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <p className="text-text-secondary text-center py-12">Communauté introuvable</p>
      </div>
    )
  }

  const handleJoin = () => {
    setError(null)
    joinCommunity.mutate(
      { slug: community.slug, action: 'join' },
      { onError: () => setError('Impossible de rejoindre cette communauté') }
    )
  }

  const handleLeave = () => {
    setError(null)
    joinCommunity.mutate(
      { slug: community.slug, action: 'leave' },
      { onError: () => setError('Impossible de quitter cette communauté') }
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Link
        to="/communities"
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        Retour
      </Link>
      <CommunityHeader
        community={community}
        onJoin={handleJoin}
        onLeave={handleLeave}
        notificationLevel={notificationLevel}
        onNotificationChange={setNotificationLevel}
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 mt-6 border-b border-[rgba(255,255,255,0.08)]">
        {tabs.map((tab) => {
          if (tab === 'Administration' && !community.is_admin) return null
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                'px-4 py-2 text-sm transition-colors',
                activeTab === tab
                  ? 'text-accent-red border-b-2 border-accent-red font-medium'
                  : 'text-text-secondary hover:text-text-primary'
              )}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      <div className="mt-4">
        {activeTab === 'Feed' && (
          <div className="text-center py-12 text-text-secondary">
            Les publications de la communauté apparaîtront ici.
          </div>
        )}
        {activeTab === 'Discussions' && (
          <div className="text-center py-12 text-text-secondary">
            Les discussions structurées apparaîtront ici.
          </div>
        )}
        {activeTab === 'Membres' && <MemberList community={community} />}
        {activeTab === 'À propos' && <AboutSection community={community} />}
        {activeTab === 'Administration' && <AdminSection community={community} />}
      </div>

      {error && (
        <p className="text-accent-red text-sm mt-4 text-center">{error}</p>
      )}
    </div>
  )
}

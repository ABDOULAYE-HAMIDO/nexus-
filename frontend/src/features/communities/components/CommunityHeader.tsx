import { useState } from 'react'
import { Badge } from '@/components/shared/Badge'
import { Button } from '@/components/ui/Button'
import { Users, Settings, LogOut, Bell, BellOff, MoreHorizontal, Flag, Share2 } from 'lucide-react'
import { CommunityDetail } from '../types'

interface CommunityHeaderProps {
  community: CommunityDetail
  onJoin?: () => void
  onLeave?: () => void
  onSettings?: () => void
  notificationLevel?: string
  onNotificationChange?: (level: string) => void
}

export function CommunityHeader({ community, onJoin, onLeave, onSettings, notificationLevel = 'important', onNotificationChange }: CommunityHeaderProps) {
  const [showMenu, setShowMenu] = useState(false)
  const [showNotifMenu, setShowNotifMenu] = useState(false)

  const joinLabel = community.community_type === 'restricted' ? 'Demander à rejoindre' : 'Rejoindre'
  const notifIcons: Record<string, React.ReactNode> = {
    all: <Bell size={16} />,
    important: <Bell size={16} />,
    none: <BellOff size={16} />,
  }

  return (
    <div className="bg-secondary-dark rounded-xl overflow-hidden border border-[rgba(255,255,255,0.08)]">
      <div className="h-32 bg-gradient-to-r from-accent-red/20 to-accent-blue/20">
        {community.banner && <img src={community.banner} alt="" className="w-full h-full object-cover" />}
      </div>
      <div className="px-6 pb-6">
        <div className="flex items-end justify-between -mt-10 mb-4">
          {community.avatar ? (
            <img src={community.avatar} alt={community.name} className="w-20 h-20 rounded-xl object-cover shrink-0 border-4 border-secondary-dark" />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-accent-blue flex items-center justify-center text-white text-2xl font-bold shrink-0 border-4 border-secondary-dark">{community.name.charAt(0).toUpperCase()}</div>
          )}
          <div className="flex gap-2">
            {community.is_member ? (
              <>
                <div className="relative">
                  <button onClick={() => setShowNotifMenu(!showNotifMenu)} className="p-2 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Notifications">
                    {notifIcons[notificationLevel] || <Bell size={16} />}
                  </button>
                  {showNotifMenu && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowNotifMenu(false)} />
                      <div className="absolute right-0 top-full mt-1 z-20 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-1 shadow-xl w-40">
                        {(['all', 'important', 'none'] as const).map((level) => (
                          <button
                            key={level}
                            onClick={() => { onNotificationChange?.(level); setShowNotifMenu(false) }}
                            className={`flex items-center gap-2 px-3 py-2 text-sm w-full rounded-md ${notificationLevel === level ? 'text-accent-red' : 'text-text-secondary hover:text-text-primary'} hover:bg-[rgba(255,255,255,0.05)]`}
                          >
                            {level === 'all' ? 'Toutes' : level === 'important' ? 'Importantes' : 'Aucune'}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                {community.is_admin && (
                  <Button variant="secondary" size="sm" icon={<Settings size={16} />} onClick={onSettings} />
                )}
                <Button variant="ghost" size="sm" icon={<LogOut size={16} />} onClick={onLeave}>
                  Quitter
                </Button>
              </>
            ) : (
              <Button variant="primary" size="sm" icon={<Users size={16} />} onClick={onJoin}>
                {joinLabel}
              </Button>
            )}
            <div className="relative">
              <button onClick={() => setShowMenu(!showMenu)} className="p-2 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Plus d'options">
                <MoreHorizontal size={16} />
              </button>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 z-20 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-1 shadow-xl w-40">
                    <button onClick={() => { navigator.clipboard.writeText(window.location.href); setShowMenu(false) }} className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:text-text-primary w-full rounded-md hover:bg-[rgba(255,255,255,0.05)]">
                      <Share2 size={14} /> Partager
                    </button>
                    <button onClick={() => { window.open(`mailto:?subject=Signaler ${community.name}&body=${encodeURIComponent(window.location.href)}`); setShowMenu(false) }} className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:text-text-primary w-full rounded-md hover:bg-[rgba(255,255,255,0.05)]">
                      <Flag size={14} /> Signaler
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <h1 className="text-2xl font-display font-bold text-text-primary flex items-center gap-2">
          {community.name}
          {community.is_verified && (
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-accent-blue fill-current" aria-label="Vérifié">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
          )}
        </h1>
        <p className="text-text-secondary text-sm mt-2">{community.description_short}</p>
        {community.domains.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {community.domains.map((domain) => (
              <span key={domain} className="px-2 py-0.5 text-xs bg-primary-dark rounded-full text-text-secondary">{domain}</span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-3 mt-3 text-sm text-text-secondary">
          <Badge variant={community.community_type === 'official' ? 'primary' : 'secondary'} size="sm">{community.community_type}</Badge>
          <span>{community.members_count} membre{community.members_count > 1 ? 's' : ''}</span>
          <span>{community.posts_count} publication{community.posts_count > 1 ? 's' : ''}</span>
          {community.online_count !== undefined && <span>{community.online_count} en ligne</span>}
        </div>
      </div>
    </div>
  )
}

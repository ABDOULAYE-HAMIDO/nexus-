import { useState, useRef, useEffect } from 'react'
import { Avatar } from '@/components/shared/Avatar'
import { Button } from '@/components/ui/Button'
import { Settings, Share2, MessageCircle, UserPlus, MapPin, ExternalLink, MoreHorizontal, Flag, Ban, Copy, Eye, Camera, CheckCircle2, Crown } from 'lucide-react'
import { Profile } from '../types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useNavigate } from 'react-router-dom'

interface ProfileHeaderProps {
  profile: Profile
  isOwnProfile: boolean
  onFollow?: () => void
  onMessage?: () => void
  onEdit?: () => void
}

export function ProfileHeader({ profile, isOwnProfile, onFollow, onMessage, onEdit }: ProfileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const copyProfileLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setMenuOpen(false)
  }

  const memberSince = profile.user.date_joined
    ? format(new Date(profile.user.date_joined), 'MMMM yyyy', { locale: fr })
    : null

  return (
    <div className="relative">
      <div className="group relative h-[180px] md:h-[280px] bg-gradient-to-r from-accent-red/20 to-accent-blue/20 rounded-xl overflow-hidden">
        {profile.banner && (
          <img src={profile.banner} alt="Bannière de profil" className="w-full h-full object-cover" />
        )}
        {isOwnProfile && (
          <button className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/50 rounded-lg text-white text-xs hover:bg-black/70 transition-colors opacity-0 group-hover:opacity-100">
            <Camera size={14} />
            Modifier la bannière
          </button>
        )}
      </div>
      <div className="px-6 pb-6">
        <div className="flex items-end justify-between -mt-14 mb-4 pl-0 md:pl-6">
          <div className="relative">
            <div className="w-[90px] h-[90px] md:w-[120px] md:h-[120px] rounded-full border-4 border-primary-dark overflow-hidden">
              <Avatar src={profile.avatar} size="xl" username={profile.user.username} isPremium={profile.user.is_premium} className="!w-full !h-full" />
            </div>
            {isOwnProfile && (
              <button className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 hover:opacity-100 transition-opacity" title="Changer la photo">
                <Camera size={20} className="text-white" />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            {isOwnProfile ? (
              <>
                <Button variant="outline" size="sm" icon={<Eye size={16} />}>
                  Aperçu
                </Button>
                <Button variant="outline" size="sm" icon={<Share2 size={16} />} onClick={copyProfileLink}>
                  Partager
                </Button>
                <Button variant="outline" size="sm" icon={<Settings size={16} />} onClick={onEdit}>
                  Modifier le profil
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  icon={profile.user.is_followed_by_me ? <CheckCircle2 size={16} /> : <UserPlus size={16} />}
                  onClick={onFollow}
                >
                  {profile.user.is_followed_by_me ? 'Abonné' : 'Suivre'}
                </Button>
                <Button variant="secondary" size="sm" icon={<MessageCircle size={16} />} onClick={onMessage}>
                  Message
                </Button>
                <div ref={menuRef} className="relative">
                  <Button variant="ghost" size="sm" icon={<MoreHorizontal size={16} />} onClick={() => setMenuOpen(!menuOpen)} />
                  {menuOpen && (
                    <div className="absolute right-0 mt-1 w-52 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl z-50 py-1">
                      <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)]">
                        <Flag size={14} /> Signaler
                      </button>
                      <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)]">
                        <Ban size={14} /> Bloquer
                      </button>
                      <div className="border-t border-[rgba(255,255,255,0.08)] my-1" />
                      <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)]">
                        <Share2 size={14} /> Partager le profil
                      </button>
                      <button onClick={copyProfileLink} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)]">
                        <Copy size={14} /> Copier le lien
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <h1 className="text-2xl font-display font-bold text-text-primary">
          {profile.first_name || profile.last_name ? `${profile.first_name} ${profile.last_name}`.trim() : profile.display_name}
        </h1>
        <p className="text-base text-text-secondary font-body">@{profile.user.username}</p>
        {profile.headline && <p className="text-base italic text-text-secondary mt-1">{profile.headline}</p>}
        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-text-secondary">
          {profile.location && <span className="flex items-center gap-1"><MapPin size={14} />{profile.location}</span>}
          {profile.website && (
            <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-accent-blue hover:underline">
              <ExternalLink size={14} />{(() => { try { return new URL(profile.website).hostname } catch { return profile.website } })()}
            </a>
          )}
          {profile.user.is_premium && (
            <span className="flex items-center gap-1 text-xs text-gold">
              <Crown size={14} /> Premium
            </span>
          )}
          {memberSince && (
            <span className="text-xs text-text-secondary">Membre depuis {memberSince}</span>
          )}
        </div>
        <div className="flex items-center gap-4 mt-3 text-sm">
          <button onClick={() => navigate(`/profile/${profile.user.username}/followers`)} className="flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors">
            <span className="font-bold text-text-primary">{profile.followers_count}</span> Abonnés
          </button>
          <button onClick={() => navigate(`/profile/${profile.user.username}/following`)} className="flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors">
            <span className="font-bold text-text-primary">{profile.following_count}</span> Abonnements
          </button>
          <button onClick={() => window.location.href = `/profile/${profile.user.username}?tab=posts`} className="flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors">
            <span className="font-bold text-text-primary">{profile.posts_count}</span> Contributions
          </button>
        </div>
        {profile.bio_short && <p className="text-text-secondary mt-3 text-sm leading-relaxed">{profile.bio_short}</p>}
      </div>
    </div>
  )
}

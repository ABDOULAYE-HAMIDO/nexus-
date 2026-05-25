import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import {
  Eye,
  Wifi,
  MessageSquare,
  Search,
  Ban,
  VolumeX,
  MessageCircle,
} from 'lucide-react'

interface BlockedUser {
  id: number
  username: string
  display_name: string
  avatar_url: string | null
}

interface MutedUser {
  id: number
  username: string
  display_name: string
  avatar_url: string | null
}

const mockBlocked: BlockedUser[] = [
  { id: 1, username: 'spam_user', display_name: 'Spam User', avatar_url: null },
  { id: 2, username: 'troll42', display_name: 'Troll Account', avatar_url: null },
]

const mockMuted: MutedUser[] = [
  { id: 3, username: 'noisy_account', display_name: 'Noisy Account', avatar_url: null },
]

export default function PrivacySection() {
  const [profileVisibility, setProfileVisibility] = useState('everyone')
  const [followersVisibility, setFollowersVisibility] = useState('everyone')
  const [activityVisibility, setActivityVisibility] = useState('everyone')
  const [onlineStatus, setOnlineStatus] = useState(true)
  const [dmFrom, setDmFrom] = useState('everyone')
  const [searchIndexing, setSearchIndexing] = useState(true)
  const [readActivity, setReadActivity] = useState(true)
  const [blocked] = useState<BlockedUser[]>(mockBlocked)
  const [muted] = useState<MutedUser[]>(mockMuted)

  const SelectField = ({ label, value, onChange, options }: {
    label: string
    value: string
    onChange: (v: string) => void
    options: { value: string; label: string }[]
  }) => (
    <div className="flex items-center justify-between py-3">
      <span className="text-text-primary text-sm">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-primary-dark text-text-primary border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-accent-red transition-colors cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )

  const ToggleField = ({ label, description, enabled, onChange }: {
    label: string
    description?: string
    enabled: boolean
    onChange: (v: boolean) => void
  }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <span className="text-text-primary text-sm">{label}</span>
        {description && <p className="text-text-secondary text-xs mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          enabled ? 'bg-accent-red' : 'bg-[rgba(255,255,255,0.15)]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
            enabled ? 'translate-x-5' : ''
          }`}
        />
      </button>
    </div>
  )

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-display font-bold text-text-primary mb-1">Confidentialité</h2>
        <p className="text-sm text-text-secondary">Contrôlez qui peut voir votre activité et interagir avec vous</p>
      </div>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Eye size={18} className="text-accent-red" />
          Visibilité du profil
        </h3>
        <div className="divide-y divide-[rgba(255,255,255,0.05)]">
          <SelectField
            label="Visibilité du profil"
            value={profileVisibility}
            onChange={setProfileVisibility}
            options={[
              { value: 'everyone', label: 'Tout le monde' },
              { value: 'members', label: 'Membres uniquement' },
              { value: 'followers', label: 'Abonnés uniquement' },
              { value: 'onlyme', label: 'Moi uniquement' },
            ]}
          />
          <SelectField
            label="Visibilité des abonnés"
            value={followersVisibility}
            onChange={setFollowersVisibility}
            options={[
              { value: 'everyone', label: 'Tout le monde' },
              { value: 'followers', label: 'Abonnés uniquement' },
              { value: 'onlyme', label: 'Moi uniquement' },
            ]}
          />
          <SelectField
            label="Visibilité de l'activité"
            value={activityVisibility}
            onChange={setActivityVisibility}
            options={[
              { value: 'everyone', label: 'Tout le monde' },
              { value: 'followers', label: 'Abonnés uniquement' },
              { value: 'onlyme', label: 'Moi uniquement' },
            ]}
          />
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Wifi size={18} className="text-accent-red" />
          Présence en ligne
        </h3>
        <ToggleField
          label="Statut en ligne"
          description="Afficher quand vous êtes en ligne"
          enabled={onlineStatus}
          onChange={setOnlineStatus}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <MessageSquare size={18} className="text-accent-red" />
          Messages privés
        </h3>
        <SelectField
          label="Recevoir des messages de"
          value={dmFrom}
          onChange={setDmFrom}
          options={[
            { value: 'everyone', label: 'Tout le monde' },
            { value: 'followers', label: 'Abonnés uniquement' },
            { value: 'nobody', label: 'Personne' },
          ]}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Search size={18} className="text-accent-red" />
          Indexation
        </h3>
        <ToggleField
          label="Indexation par les moteurs de recherche"
          description="Permettre aux moteurs de recherche d'indexer votre profil"
          enabled={searchIndexing}
          onChange={setSearchIndexing}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <MessageCircle size={18} className="text-accent-red" />
          Activité de lecture
        </h3>
        <ToggleField
          label="Désactiver le 'vu' sur les messages"
          description="Les autres utilisateurs ne verront pas si vous avez lu leurs messages"
          enabled={readActivity}
          onChange={setReadActivity}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Ban size={18} className="text-accent-red" />
          Utilisateurs bloqués
        </h3>
        {blocked.length === 0 ? (
          <p className="text-text-secondary text-sm">Aucun utilisateur bloqué</p>
        ) : (
          <div className="space-y-2">
            {blocked.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-2 px-3 bg-primary-dark rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center text-sm text-text-primary font-medium">
                    {u.display_name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-text-primary text-sm font-medium">{u.display_name}</p>
                    <p className="text-text-secondary text-xs">@{u.username}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm">Débloquer</Button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <VolumeX size={18} className="text-accent-red" />
          Utilisateurs masqués
        </h3>
        {muted.length === 0 ? (
          <p className="text-text-secondary text-sm">Aucun utilisateur masqué</p>
        ) : (
          <div className="space-y-2">
            {muted.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-2 px-3 bg-primary-dark rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center text-sm text-text-primary font-medium">
                    {u.display_name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-text-primary text-sm font-medium">{u.display_name}</p>
                    <p className="text-text-secondary text-xs">@{u.username}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm">Démasquer</Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

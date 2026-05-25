import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ImagePlus } from 'lucide-react'
import { CreateCommunityPayload, CommunityType } from '../types'

interface CreateCommunityModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateCommunityPayload) => void
  loading?: boolean
}

export function CreateCommunityModal({ isOpen, onClose, onSubmit, loading }: CreateCommunityModalProps) {
  const [name, setName] = useState('')
  const [descriptionShort, setDescriptionShort] = useState('')
  const [descriptionLong, setDescriptionLong] = useState('')
  const [communityType, setCommunityType] = useState<CommunityType>('public')
  const [domainsText, setDomainsText] = useState('')
  const [avatar, setAvatar] = useState<File | null>(null)
  const [banner, setBanner] = useState<File | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name,
      description_short: descriptionShort,
      description_long: descriptionLong,
      community_type: communityType,
      domains: domainsText.split(',').map((d) => d.trim()).filter(Boolean),
      avatar,
      banner,
    })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Créer une communauté" size="md">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">Nom</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]"
          />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Description courte</label>
          <textarea
            value={descriptionShort}
            onChange={(e) => setDescriptionShort(e.target.value)}
            required
            maxLength={160}
            rows={2}
            className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]"
          />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Description longue</label>
          <textarea
            value={descriptionLong}
            onChange={(e) => setDescriptionLong(e.target.value)}
            rows={4}
            className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]"
          />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Domaines (séparés par des virgules)</label>
          <input
            value={domainsText}
            onChange={(e) => setDomainsText(e.target.value)}
            className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]"
            placeholder="sciences, technologie, art..."
          />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Type</label>
          <select
            value={communityType}
            onChange={(e) => setCommunityType(e.target.value as CommunityType)}
            className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]"
          >
            <option value="public">Publique</option>
            <option value="restricted">Restreinte</option>
            <option value="private">Privée</option>
          </select>
        </div>
        <div className="flex gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Avatar</label>
            <label className="flex items-center gap-2 px-3 py-2 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.08)] cursor-pointer hover:border-accent-red/30">
              <ImagePlus size={16} />
              <span className="text-sm text-text-secondary">{avatar ? avatar.name : 'Choisir'}</span>
              <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files?.[0] || null)} className="hidden" />
            </label>
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Bannière</label>
            <label className="flex items-center gap-2 px-3 py-2 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.08)] cursor-pointer hover:border-accent-red/30">
              <ImagePlus size={16} />
              <span className="text-sm text-text-secondary">{banner ? banner.name : 'Choisir'}</span>
              <input type="file" accept="image/*" onChange={(e) => setBanner(e.target.files?.[0] || null)} className="hidden" />
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading}>Créer</Button>
        </div>
      </form>
    </Modal>
  )
}

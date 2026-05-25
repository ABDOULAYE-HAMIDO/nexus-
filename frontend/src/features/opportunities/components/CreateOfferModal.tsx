import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { OfferType, RemoteType } from '../types'

interface CreateOfferModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: Record<string, unknown>) => void
  loading?: boolean
}

export function CreateOfferModal({ isOpen, onClose, onSubmit, loading }: CreateOfferModalProps) {
  const [title, setTitle] = useState('')
  const [organization, setOrganization] = useState('')
  const [description, setDescription] = useState('')
  const [offerType, setOfferType] = useState<OfferType>('cdi')
  const [remote, setRemote] = useState<RemoteType>('hybrid')
  const [location, setLocation] = useState('')
  const [salary, setSalary] = useState('')
  const [deadline, setDeadline] = useState('')
  const [positionsCount, setPositionsCount] = useState(1)
  const [skillsText, setSkillsText] = useState('')
  const [educationLevel, setEducationLevel] = useState('')
  const [applyUrl, setApplyUrl] = useState('')
  const [logo, setLogo] = useState<File | null>(null)

  const skills = skillsText.split(',').map((s) => s.trim()).filter(Boolean)

  const skillsOverLimit = skills.length > 10

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (skillsOverLimit) return
    onSubmit({
      title,
      organization,
      description,
      offer_type: offerType,
      remote,
      location,
      salary,
      deadline: deadline || undefined,
      positions_count: positionsCount,
      skills_required: skills.slice(0, 10),
      education_level: educationLevel || undefined,
      apply_url: applyUrl || undefined,
      logo: logo || undefined,
    })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Publier une offre" size="xl">
      <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Titre *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Organisation *</label>
            <input value={organization} onChange={(e) => setOrganization(e.target.value)} required className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Description *</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={6} maxLength={5000} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          <p className="text-xs text-text-secondary mt-1 text-right">{description.length}/5000</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Type</label>
            <select value={offerType} onChange={(e) => setOfferType(e.target.value as OfferType)} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
              <option value="cdi">CDI</option>
              <option value="cdd">CDD</option>
              <option value="stage">Stage / Alternance</option>
              <option value="freelance">Freelance / Mission</option>
              <option value="collaboration">Collaboration</option>
              <option value="grant">Bourse / Financement</option>
              <option value="mentoring">Mentorat</option>
              <option value="call">Appel à contributions</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Télétravail</label>
            <select value={remote} onChange={(e) => setRemote(e.target.value as RemoteType)} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
              <option value="full">Full remote</option>
              <option value="hybrid">Hybride</option>
              <option value="onsite">Présentiel uniquement</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Niveau d'études requis</label>
            <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
              <option value="">Non spécifié</option>
              <option value="bac">Bac</option>
              <option value="bac+2">Bac+2</option>
              <option value="bac+3">Bac+3 (Licence)</option>
              <option value="bac+5">Bac+5 (Master)</option>
              <option value="bac+8">Bac+8 (Doctorat)</option>
              <option value="autodidacte">Autodidacte</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Lien de candidature externe</label>
            <input type="url" value={applyUrl} onChange={(e) => setApplyUrl(e.target.value)} placeholder="https://" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Localisation</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Salaire</label>
            <input value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="ex: 40-50k€" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Date limite</label>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Nombre de postes</label>
            <input type="number" value={positionsCount} onChange={(e) => setPositionsCount(Number(e.target.value))} min={1} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Compétences requises (séparées par des virgules)</label>
          <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="React, TypeScript, Node.js" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          <p className="text-xs text-text-secondary mt-1">Maximum 10 compétences{(skills.length > 10) ? <span className="text-accent-red ml-1">({skills.length}/10 - veuillez réduire)</span> : <span className="ml-1">({skills.length}/10)</span>}</p>
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Logo de l'organisation</label>
          <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] || null)} className="w-full text-sm text-text-secondary file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-light file:text-text-primary hover:file:bg-primary file:cursor-pointer" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading} disabled={skillsOverLimit}>Publier</Button>
        </div>
      </form>
    </Modal>
  )
}

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TagInput } from '@/components/ui/TagInput'
import { ExperienceForm } from './ExperienceForm'
import { EducationForm } from './EducationForm'
import { Experience, Education, Publication } from '../../types'

interface ExpertiseTabProps {
  initial?: {
    headline?: string
    bio_short?: string
    bio_long?: string
    expertise_domains?: string[]
    education_level?: string
    institutions?: string[]
    skills?: string[]
    publications?: Publication[]
    educations?: Education[]
    experiences?: Experience[]
  }
  onSubmit: (data: Record<string, unknown>) => void
  onCancel: () => void
}

const educationLevels = [
  { value: 'autodidact', label: 'Autodidacte' },
  { value: 'bac', label: 'Bac' },
  { value: 'bac2', label: 'Bac+2' },
  { value: 'bac3', label: 'Bac+3 (Licence)' },
  { value: 'bac5', label: 'Bac+5 (Master)' },
  { value: 'bac8', label: 'Bac+8 (Doctorat)' },
  { value: 'postdoc', label: 'Post-Doctorat' },
]

const domainSuggestions = ['Intelligence Artificielle', 'Philosophie', 'Droit', 'Médecine', 'Physique', 'Mathématiques', 'Littérature', 'Histoire', 'Sociologie', 'Psychologie', 'Biologie', 'Chimie', 'Informatique', 'Économie', 'Politique', 'Art', 'Musique', 'Cinéma', 'Architecture', 'Théologie']

export function ExpertiseTab({ initial, onSubmit, onCancel }: ExpertiseTabProps) {
  const { register, handleSubmit } = useForm({ defaultValues: initial })
  const [domains, setDomains] = useState<string[]>(initial?.expertise_domains || [])
  const [skills, setSkills] = useState<string[]>(initial?.skills || [])
  const [institutions, setInstitutions] = useState<string[]>(initial?.institutions || [])
  const [publications, setPublications] = useState<Publication[]>(initial?.publications || [])
  const [experiences, setExperiences] = useState<Experience[]>(initial?.experiences || [])
  const [educations, setEducations] = useState<Education[]>(initial?.educations || [])
  const [showExpForm, setShowExpForm] = useState(false)
  const [showEduForm, setShowEduForm] = useState(false)
  const [editingPub, setEditingPub] = useState<{ index: number; pub: Publication } | null>(null)

  const addExperience = (data: Partial<Experience>) => {
    setExperiences([...experiences, data as Experience])
    setShowExpForm(false)
  }

  const addEducation = (data: Partial<Education>) => {
    setEducations([...educations, data as Education])
    setShowEduForm(false)
  }

  const addPublication = () => {
    setPublications([...publications, { title: '', link: '', year: new Date().getFullYear(), type: 'article' }])
  }

  const updatePublication = (index: number, pub: Publication) => {
    const updated = [...publications]
    updated[index] = pub
    setPublications(updated)
    setEditingPub(null)
  }

  const handleFormSubmit = (data: Record<string, unknown>) => {
    onSubmit({ ...data, expertise_domains: domains, skills, institutions, publications, experiences, educations })
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm text-text-secondary mb-1">Titre professionnel</label>
        <input {...register('headline', { maxLength: 80 })} placeholder="Data Scientist | Philosophe" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Biographie courte</label>
        <textarea {...register('bio_short', { maxLength: 160 })} rows={2} maxLength={160} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Biographie longue</label>
        <textarea {...register('bio_long', { maxLength: 1000 })} rows={4} maxLength={1000} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Domaines d'expertise (max 5)</label>
        <TagInput tags={domains} onChange={setDomains} max={5} suggestions={domainSuggestions} placeholder="Ajouter un domaine..." />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Niveau d'études</label>
        <select {...register('education_level')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
          <option value="">Sélectionnez</option>
          {educationLevels.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Établissements fréquentés</label>
        <TagInput tags={institutions} onChange={setInstitutions} max={10} placeholder="Ajouter un établissement..." suggestions={['Université Paris-Saclay', 'Sorbonne Université', 'Université PSL', 'ENS', 'Polytechnique', 'CentraleSupélec', 'HEC Paris', 'ESSEC', 'Sciences Po', 'Collège de France']} />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Compétences (max 20)</label>
        <TagInput tags={skills} onChange={setSkills} max={20} placeholder="Ajouter une compétence..." suggestions={['Python', 'TypeScript', 'React', 'Django', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'TensorFlow', 'PyTorch', 'NLP', 'Computer Vision', 'Data Science', 'DevOps', 'Cloud Computing']} />
      </div>

      {/* Publications */}
      <div>
        <label className="block text-sm text-text-secondary mb-1">Publications / Travaux</label>
        {publications.map((pub, i) => (
          editingPub?.index === i ? (
            <div key={i} className="flex gap-2 mb-2 p-2 bg-primary-dark rounded-lg">
              <input value={pub.title} onChange={(e) => updatePublication(i, { ...pub, title: e.target.value })} placeholder="Titre" className="flex-1 bg-transparent text-sm text-text-primary border-b border-[rgba(255,255,255,0.08)] px-1" />
              <input value={pub.link} onChange={(e) => updatePublication(i, { ...pub, link: e.target.value })} placeholder="Lien" className="w-32 bg-transparent text-sm text-text-primary border-b border-[rgba(255,255,255,0.08)] px-1" />
              <input type="number" value={pub.year} onChange={(e) => updatePublication(i, { ...pub, year: parseInt(e.target.value) || new Date().getFullYear() })} className="w-16 bg-transparent text-sm text-text-primary border-b border-[rgba(255,255,255,0.08)] px-1" />
              <select value={pub.type} onChange={(e) => updatePublication(i, { ...pub, type: e.target.value })} className="bg-transparent text-sm text-text-primary border-b border-[rgba(255,255,255,0.08)] px-1">
                <option value="article">Article</option>
                <option value="book">Livre</option>
                <option value="thesis">Thèse</option>
                <option value="paper">Paper</option>
              </select>
              <button type="button" onClick={() => setEditingPub(null)} className="text-accent-green text-xs">OK</button>
            </div>
          ) : (
            <div key={i} className="flex items-center gap-2 mb-1 p-2 bg-primary-dark rounded-lg">
              <span className="text-sm text-text-primary flex-1">{pub.title} ({pub.year})</span>
              <button type="button" onClick={() => setEditingPub({ index: i, pub })} className="text-text-secondary hover:text-accent-blue"><Pencil size={14} /></button>
              <button type="button" onClick={() => setPublications(publications.filter((_, idx) => idx !== i))} className="text-text-secondary hover:text-accent-red"><Trash2 size={14} /></button>
            </div>
          )
        ))}
        <button type="button" onClick={addPublication} className="flex items-center gap-1 text-sm text-accent-blue hover:text-accent-red transition-colors mt-1"><Plus size={14} /> Ajouter une publication</button>
      </div>

      {/* Experiences */}
      <div>
        <label className="block text-sm text-text-secondary mb-1">Expériences professionnelles</label>
        {experiences.map((exp, i) => (
          <div key={i} className="flex items-center gap-2 mb-1 p-2 bg-primary-dark rounded-lg">
            <span className="text-sm text-text-primary flex-1">{exp.title} @ {exp.company}</span>
            <button type="button" onClick={() => setExperiences(experiences.filter((_, idx) => idx !== i))} className="text-text-secondary hover:text-accent-red"><Trash2 size={14} /></button>
          </div>
        ))}
        {showExpForm ? (
          <ExperienceForm onSubmit={addExperience} onCancel={() => setShowExpForm(false)} />
        ) : (
          <button type="button" onClick={() => setShowExpForm(true)} className="flex items-center gap-1 text-sm text-accent-blue hover:text-accent-red transition-colors mt-1"><Plus size={14} /> Ajouter une expérience</button>
        )}
      </div>

      {/* Education */}
      <div>
        <label className="block text-sm text-text-secondary mb-1">Formation</label>
        {educations.map((edu, i) => (
          <div key={i} className="flex items-center gap-2 mb-1 p-2 bg-primary-dark rounded-lg">
            <span className="text-sm text-text-primary flex-1">{edu.degree} - {edu.school}</span>
            <button type="button" onClick={() => setEducations(educations.filter((_, idx) => idx !== i))} className="text-text-secondary hover:text-accent-red"><Trash2 size={14} /></button>
          </div>
        ))}
        {showEduForm ? (
          <EducationForm onSubmit={addEducation} onCancel={() => setShowEduForm(false)} />
        ) : (
          <button type="button" onClick={() => setShowEduForm(true)} className="flex items-center gap-1 text-sm text-accent-blue hover:text-accent-red transition-colors mt-1"><Plus size={14} /> Ajouter une formation</button>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-[rgba(255,255,255,0.08)]">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

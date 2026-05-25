import { useState } from 'react'
import { clsx } from 'clsx'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { SearchCategory } from '../types'

interface SearchFiltersProps {
  activeCategory: SearchCategory
  onCategoryChange: (category: SearchCategory) => void
  onFiltersChange?: (filters: Record<string, unknown>) => void
}

const categories: { key: SearchCategory; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'users', label: 'Personnes' },
  { key: 'posts', label: 'Publications' },
  { key: 'communities', label: 'Communautés' },
  { key: 'opportunities', label: 'Offres' },
  { key: 'tags', label: 'Tags' },
  { key: 'events', label: 'Événements' },
]

const DATE_PRESETS = [
  { label: "Aujourd'hui", getValue: () => ({ from: new Date().toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] }) },
  { label: 'Cette semaine', getValue: () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return { from: d.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] } } },
  { label: 'Ce mois', getValue: () => { const d = new Date(); return { from: new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0], to: d.toISOString().split('T')[0] } } },
  { label: 'Cette année', getValue: () => { const d = new Date(); return { from: `${d.getFullYear()}-01-01`, to: d.toISOString().split('T')[0] } } },
]

const CONTENT_TYPES = [
  { value: '', label: 'Tous les types' },
  { value: 'short', label: 'Post court' },
  { value: 'article', label: 'Article' },
  { value: 'debate', label: 'Débat' },
  { value: 'question', label: 'Question' },
  { value: 'poll', label: 'Sondage' },
]

const DOMAINS = [
  'Philosophie', 'Sciences', 'Technologie', 'IA', 'Littérature',
  'Art', 'Histoire', 'Droit', 'Économie', 'Politique',
  'Psychologie', 'Sociologie', 'Médecine', 'Environnement', 'Pédagogie',
]

const LANGUAGES = [
  { value: '', label: 'Toutes les langues' },
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
  { value: 'es', label: 'Español' },
  { value: 'de', label: 'Deutsch' },
  { value: 'it', label: 'Italiano' },
  { value: 'pt', label: 'Português' },
  { value: 'ru', label: 'Русский' },
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日本語' },
]

export function SearchFilters({ activeCategory, onCategoryChange, onFiltersChange }: SearchFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [datePreset, setDatePreset] = useState('')
  const [sortBy, setSortBy] = useState('relevance')
  const [location, setLocation] = useState('')
  const [tags, setTags] = useState('')
  const [domain, setDomain] = useState('')
  const [contentType, setContentType] = useState('')
  const [language, setLanguage] = useState('')

  const buildFilters = () => ({
    date_from: dateFrom || undefined,
    date_to: dateTo || undefined,
    sort_by: sortBy,
    location: location || undefined,
    tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : undefined,
    domain: domain || undefined,
    content_type: contentType || undefined,
    language: language || undefined,
  })

  const handleDatePreset = (preset: typeof DATE_PRESETS[0]) => {
    const { from, to } = preset.getValue()
    setDateFrom(from)
    setDateTo(to)
    setDatePreset(preset.label)
    onFiltersChange?.(buildFilters())
  }

  const applyAdvancedFilters = () => {
    setDatePreset('')
    onFiltersChange?.(buildFilters())
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-1 p-1 bg-primary-dark rounded-lg overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => onCategoryChange(cat.key)}
            className={clsx(
              'px-3 py-1.5 rounded-md text-sm transition-colors whitespace-nowrap',
              activeCategory === cat.key
                ? 'bg-accent-red text-white'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        Filtres avancés
      </button>
      {showAdvanced && (
        <div className="grid grid-cols-2 gap-3 p-4 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.08)]">
          <div className="col-span-2">
            <label className="block text-xs text-text-secondary mb-1">Date</label>
            <div className="flex flex-wrap gap-1 mb-2">
              {DATE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => handleDatePreset(p)}
                  className={clsx(
                    'px-2.5 py-1 rounded text-xs transition-colors',
                    datePreset === p.label ? 'bg-accent-red text-white' : 'bg-primary-light text-text-secondary hover:text-text-primary'
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setDatePreset('') }} className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]" />
              <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setDatePreset('') }} className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Domaine</label>
            <select value={domain} onChange={(e) => setDomain(e.target.value)} className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]">
              <option value="">Tous les domaines</option>
              {DOMAINS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Type de contenu</label>
            <select value={contentType} onChange={(e) => setContentType(e.target.value)} className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]">
              {CONTENT_TYPES.map((ct) => (
                <option key={ct.value} value={ct.value}>{ct.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Langue</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]">
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Trier par</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]">
              <option value="relevance">Pertinence</option>
              <option value="date">Date</option>
              <option value="popularity">Popularité</option>
              <option value="activity">Activité</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Localisation</label>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ville, pays..." className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]" />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-text-secondary mb-1">Tags (séparés par des virgules)</label>
            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="React, TypeScript, Node.js" className="w-full bg-primary-light text-text-primary rounded-lg px-3 py-1.5 text-sm border border-[rgba(255,255,255,0.08)]" />
          </div>
          <div className="col-span-2 flex justify-end">
            <button onClick={applyAdvancedFilters} className="px-4 py-1.5 bg-accent-red text-white rounded-lg text-sm hover:bg-accent-red/90 transition-colors">
              Appliquer les filtres
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { X, Plus, Hash, Bookmark } from 'lucide-react'

interface TagsDomainSelectorProps {
  tags: string[]
  domains: string[]
  onTagsChange: (tags: string[]) => void
  onDomainsChange: (domains: string[]) => void
}

const SUGGESTED_DOMAINS = [
  'Philosophie', 'Sciences', 'Technologie', 'IA', 'Droit',
  'Politique', 'Économie', 'Histoire', 'Art', 'Littérature',
  'Santé', 'Éducation', 'Environnement', 'Spiritualité', 'Société',
]

export function TagsDomainSelector({ tags, domains, onTagsChange, onDomainsChange }: TagsDomainSelectorProps) {
  const [tagInput, setTagInput] = useState('')

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, '')
    if (t && !tags.includes(t) && tags.length < 10) {
      onTagsChange([...tags, t])
      setTagInput('')
    }
  }

  const removeTag = (t: string) => onTagsChange(tags.filter((x) => x !== t))

  const toggleDomain = (d: string) => {
    if (domains.includes(d)) {
      onDomainsChange(domains.filter((x) => x !== d))
    } else if (domains.length < 5) {
      onDomainsChange([...domains, d])
    }
  }

  return (
    <div className="space-y-3 mt-3 p-3 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)]">
      {/* Hashtags */}
      <div>
        <p className="text-xs text-text-secondary font-medium uppercase tracking-wider mb-2 flex items-center gap-1">
          <Hash size={12} /> Hashtags ({tags.length}/10)
        </p>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {tags.map((t) => (
            <span key={t} className="flex items-center gap-1 bg-accent-red/10 text-accent-red text-xs px-2 py-0.5 rounded-full">
              #{t}
              <button onClick={() => removeTag(t)} className="hover:bg-accent-red/20 rounded-full p-0.5">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTag()}
            placeholder="Ajouter un hashtag..."
            maxLength={50}
            className="flex-1 bg-secondary-dark text-sm text-text-primary placeholder-text-secondary px-3 py-1.5 rounded-md focus:outline-none border border-[rgba(255,255,255,0.06)]"
          />
          <button onClick={addTag} className="p-1.5 bg-accent-red/10 hover:bg-accent-red/20 rounded-md transition-colors">
            <Plus size={14} className="text-accent-red" />
          </button>
        </div>
      </div>

      {/* Domaines */}
      <div>
        <p className="text-xs text-text-secondary font-medium uppercase tracking-wider mb-2 flex items-center gap-1">
          <Bookmark size={12} /> Domaines ({domains.length}/5)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_DOMAINS.map((d) => {
            const active = domains.includes(d)
            return (
              <button
                key={d}
                onClick={() => toggleDomain(d)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  active
                    ? 'bg-accent-red/10 text-accent-red border-accent-red/30'
                    : 'bg-secondary-dark text-text-secondary border-[rgba(255,255,255,0.06)] hover:border-accent-red/30 hover:text-text-primary'
                }`}
              >
                {d}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

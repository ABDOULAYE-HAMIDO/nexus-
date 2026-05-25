import { useState } from 'react'
import { MapPin, X, Search } from 'lucide-react'

interface LocationPickerProps {
  value: { name: string; address?: string } | null
  onChange: (value: { name: string; address?: string } | null) => void
}

const PRESETS = [
  { name: 'Paris', address: 'Paris, France' },
  { name: 'Lyon', address: 'Lyon, France' },
  { name: 'Marseille', address: 'Marseille, France' },
  { name: 'Tunis', address: 'Tunis, Tunisie' },
  { name: 'Montréal', address: 'Montréal, Canada' },
  { name: 'Bruxelles', address: 'Bruxelles, Belgique' },
  { name: 'Dakar', address: 'Dakar, Sénégal' },
  { name: 'Abidjan', address: 'Abidjan, Côte d\'Ivoire' },
]

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const filtered = search
    ? PRESETS.filter((l) => l.name.toLowerCase().includes(search.toLowerCase()))
    : PRESETS

  if (value) {
    return (
      <div className="mt-3 flex items-center gap-2 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)] px-3 py-2">
        <MapPin size={14} className="text-accent-red shrink-0" />
        <span className="flex-1 text-sm text-text-primary">{value.name}</span>
        {value.address && <span className="text-[10px] text-text-secondary">{value.address}</span>}
        <button onClick={() => onChange(null)} className="p-0.5 hover:bg-red-500/10 rounded">
          <X size={14} className="text-red-400" />
        </button>
      </div>
    )
  }

  return (
    <div className="mt-3 relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)] px-3 py-2 text-sm text-text-secondary hover:text-text-primary w-full transition-colors"
      >
        <MapPin size={14} />
        Ajouter un lieu
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1 z-20 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-2 shadow-xl max-h-48 overflow-y-auto">
            <div className="flex items-center gap-2 bg-primary-dark rounded-md px-2 py-1.5 mb-2">
              <Search size={14} className="text-text-secondary shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un lieu..."
                className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-secondary focus:outline-none"
              />
            </div>
            {filtered.map((loc) => (
              <button
                key={loc.name}
                onClick={() => { onChange(loc); setOpen(false); setSearch('') }}
                className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)] rounded-md transition-colors"
              >
                <MapPin size={12} className="shrink-0" />
                <span>{loc.name}</span>
                {loc.address && <span className="text-[10px]">{loc.address}</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

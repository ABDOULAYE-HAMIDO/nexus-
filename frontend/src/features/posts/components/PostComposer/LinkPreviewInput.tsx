import { useState } from 'react'
import { Link, ExternalLink, X, Loader2 } from 'lucide-react'

interface LinkPreviewInputProps {
  value: string
  onChange: (url: string) => void
}

export function LinkPreviewInput({ value, onChange }: LinkPreviewInputProps) {
  const [loading, setLoading] = useState(false)

  const handleBlur = async () => {
    if (!value || !value.startsWith('http')) return
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setLoading(false)
  }

  if (!value) {
    return (
      <div className="mt-3 flex items-center gap-2 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)] px-3 py-2">
        <Link size={14} className="text-text-secondary shrink-0" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={handleBlur}
          placeholder="Collez un lien..."
          type="url"
          className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-secondary focus:outline-none"
        />
      </div>
    )
  }

  return (
    <div className="mt-3 bg-primary-dark rounded-lg border border-[rgba(255,255,255,0.06)] overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2">
        <Link size={14} className="text-text-secondary shrink-0" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="URL du lien"
          type="url"
          className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-secondary focus:outline-none"
        />
        {loading ? (
          <Loader2 size={14} className="animate-spin text-text-secondary" />
        ) : (
          <a href={value} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-text-primary">
            <ExternalLink size={14} />
          </a>
        )}
        <button onClick={() => onChange('')} className="p-0.5 hover:bg-red-500/10 rounded">
          <X size={14} className="text-red-400" />
        </button>
      </div>
      {loading && (
        <div className="h-20 bg-secondary-dark animate-pulse flex items-center justify-center">
          <Loader2 size={20} className="animate-spin text-text-secondary" />
        </div>
      )}
      {!loading && (
        <div className="h-24 bg-gradient-to-br from-accent-red/5 to-accent-blue/5 flex items-center justify-center border-t border-[rgba(255,255,255,0.06)]">
          <p className="text-xs text-text-secondary truncate max-w-[90%]">{value}</p>
        </div>
      )}
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { Hash, Loader2 } from 'lucide-react'
import { postService } from '../../services/postService'

interface HashtagDropdownProps {
  query: string
  existingTags: string[]
  onSelect: (tag: string) => void
  onClose: () => void
}

export function HashtagDropdown({ query, existingTags, onSelect, onClose }: HashtagDropdownProps) {
  const [tags, setTags] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (query.length < 1) { setTags([]); return }
    let cancelled = false
    setLoading(true)
    postService.autocompleteTags(query).then((data) => {
      if (!cancelled) {
        const filtered = data.filter((t) => !existingTags.includes(t))
        setTags(filtered)
        setLoading(false)
        setSelectedIndex(0)
      }
    }).catch(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [query, existingTags])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex((prev) => Math.min(prev + 1, tags.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex((prev) => Math.max(prev - 1, 0)) }
    if (e.key === 'Enter' && tags[selectedIndex]) { e.preventDefault(); onSelect(tags[selectedIndex]) }
    if (e.key === 'Escape') { onClose() }
  }, [tags, selectedIndex, onSelect, onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (loading) {
    return (
      <div className="absolute bottom-full left-0 mb-2 z-30 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-3 shadow-xl min-w-[180px]">
        <div className="flex items-center gap-2 text-text-secondary text-sm">
          <Loader2 size={14} className="animate-spin" />
          Recherche...
        </div>
      </div>
    )
  }

  if (tags.length === 0) return null

  return (
    <div ref={ref} className="absolute bottom-full left-0 mb-2 z-30 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl min-w-[200px] max-h-48 overflow-y-auto p-1">
      {tags.map((tag, i) => (
        <button
          key={tag}
          onClick={() => onSelect(tag)}
          className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm transition-colors ${
            i === selectedIndex ? 'bg-accent-red/10 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'
          }`}
        >
          <Hash size={14} className="text-text-secondary shrink-0" />
          <span>{tag}</span>
        </button>
      ))}
    </div>
  )
}

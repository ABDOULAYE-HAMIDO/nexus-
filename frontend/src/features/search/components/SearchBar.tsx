import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, X, Clock, TrendingUp } from 'lucide-react'
import { clsx } from 'clsx'
import { searchService } from '../services/searchService'
import { HistoryItem } from '../types'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  placeholder?: string
  className?: string
  history?: HistoryItem[]
  onClearHistory?: () => void
  onRemoveHistory?: (text: string) => void
}

export function SearchBar({
  value, onChange, onSubmit, placeholder = 'Rechercher...', className,
  history = [], onClearHistory, onRemoveHistory,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const { data: suggestions } = useQuery({
    queryKey: ['search-suggestions', value],
    queryFn: () => searchService.getSuggestions(value),
    enabled: value.length >= 2 && focused,
    staleTime: 10000,
  })

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const showDropdown = focused && value.length < 2 && history.length > 0
  const showSuggestions = focused && value.length >= 2 && suggestions && suggestions.length > 0

  const allItems = useMemo(() => {
    if (showSuggestions && suggestions) {
      return suggestions.map((s: string) => ({ text: s, type: 'suggestion' as const }))
    }
    if (showDropdown) {
      return history.map((h) => ({ text: h.text, type: 'history' as const }))
    }
    return []
  }, [history, showDropdown, showSuggestions, suggestions])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!allItems.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, allItems.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault()
      onSubmit(allItems[selectedIndex].text)
      setFocused(false)
    }
  }, [allItems, onSubmit, selectedIndex])

  useEffect(() => { setSelectedIndex(-1) }, [allItems.length])

  return (
    <div className={clsx('relative', className)}>
      <form
        onSubmit={(e) => { e.preventDefault(); onSubmit(value); setFocused(false) }}
      >
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-primary-dark text-text-primary rounded-lg pl-10 pr-8 py-2 text-sm border border-[rgba(255,255,255,0.08)] placeholder-text-secondary focus:outline-none focus:border-accent-red/50"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
          >
            <X size={14} />
          </button>
        )}
      </form>
      {allItems.length > 0 && (
        <div ref={dropdownRef} className="absolute top-full mt-1 w-full bg-primary-dark border border-[rgba(255,255,255,0.08)] rounded-lg shadow-xl z-50 py-1 max-h-60 overflow-y-auto">
          {value.length >= 2 && suggestions && (
            <div className="px-3 py-1.5 text-xs text-text-secondary flex items-center gap-1 border-b border-[rgba(255,255,255,0.05)]">
              <TrendingUp size={12} /> Suggestions
            </div>
          )}
          {showDropdown && history.length > 0 && !(value.length >= 2 && suggestions?.length) && (
            <div className="px-3 py-1.5 text-xs text-text-secondary flex items-center justify-between border-b border-[rgba(255,255,255,0.05)]">
              <span className="flex items-center gap-1"><Clock size={12} /> Récent</span>
              {onClearHistory && (
                <button onClick={onClearHistory} className="hover:text-accent-red text-xs">Effacer</button>
              )}
            </div>
          )}
          {allItems.map((item, i) => (
            <div
              key={`${item.text}-${i}`}
              className={clsx(
                'group flex items-center justify-between px-3 py-2 cursor-pointer text-sm',
                i === selectedIndex ? 'bg-accent-red/20 text-text-primary' : 'text-text-secondary hover:bg-[rgba(255,255,255,0.03)] hover:text-text-primary'
              )}
              onMouseDown={() => { onSubmit(item.text) }}
            >
              <span>{item.text}</span>
              {item.type === 'history' && onRemoveHistory && (
                <button
                  onMouseDown={(e) => { e.stopPropagation(); onRemoveHistory(item.text) }}
                  className="text-text-secondary hover:text-accent-red opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

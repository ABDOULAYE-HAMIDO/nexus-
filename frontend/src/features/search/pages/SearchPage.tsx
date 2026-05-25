import { useState, useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SearchBar } from '../components/SearchBar'
import { SearchFilters } from '../components/SearchFilters'
import { SearchResultsList } from '../components/SearchResults'
import { useSearch } from '../hooks/useSearch'
import { searchService } from '../services/searchService'
import { TrendingTag, HistoryItem } from '../types'
import { Flame, Clock, Trash2 } from 'lucide-react'

const HISTORY_KEY = 'nexus_search_history'
const MAX_HISTORY = 10

function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch {
    return []
  }
}

function saveHistory(items: HistoryItem[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)))
}

export default function SearchPage() {
  const { query, setQuery, category, setCategory, setAdvancedFilters, results, loading } = useSearch()
  const [searchHistory, setSearchHistory] = useState<HistoryItem[]>(loadHistory)

  useEffect(() => { saveHistory(searchHistory) }, [searchHistory])

  const addToHistory = useCallback((text: string) => {
    if (!text.trim()) return
    setSearchHistory(prev => {
      const filtered = prev.filter(h => h.text.toLowerCase() !== text.toLowerCase())
      return [{ text: text.trim(), timestamp: Date.now() }, ...filtered].slice(0, MAX_HISTORY)
    })
  }, [])

  const clearHistory = useCallback(() => setSearchHistory([]), [])

  const removeHistoryItem = useCallback((text: string) => {
    setSearchHistory(prev => prev.filter(h => h.text !== text))
  }, [])

  const handleSearch = useCallback((value: string) => {
    setQuery(value)
    if (value.trim().length >= 2) addToHistory(value)
  }, [setQuery, addToHistory])

  const { data: trending } = useQuery({
    queryKey: ['search-trending'],
    queryFn: () => searchService.getTrending(),
    staleTime: 5 * 60 * 1000,
  })

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <SearchBar
        value={query}
        onChange={setQuery}
        onSubmit={handleSearch}
        history={searchHistory}
        onClearHistory={clearHistory}
        onRemoveHistory={removeHistoryItem}
      />
      {query.length >= 2 && (
        <SearchFilters
          activeCategory={category}
          onCategoryChange={setCategory}
          onFiltersChange={(f) => setAdvancedFilters(f as Omit<import('../types').SearchFilters, 'category'>)}
        />
      )}
      {!query && trending && trending.length > 0 && (
        <div className="bg-primary-dark rounded-lg p-4 border border-[rgba(255,255,255,0.08)]">
          <div className="flex items-center gap-2 mb-3">
            <Flame size={16} className="text-accent-red" />
            <h3 className="text-sm font-medium text-text-primary">Tendances</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {(trending as TrendingTag[]).slice(0, 10).map((t) => (
              <button
                key={t.tag}
                onClick={() => handleSearch(t.tag)}
                className="px-3 py-1.5 bg-primary-light text-text-primary rounded-full text-sm hover:bg-accent-red/20 transition-colors"
              >
                #{t.tag}
              </button>
            ))}
          </div>
        </div>
      )}
      {!query && searchHistory.length > 0 && (
        <div className="bg-primary-dark rounded-lg p-4 border border-[rgba(255,255,255,0.08)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-text-secondary" />
              <h3 className="text-sm font-medium text-text-primary">Récent</h3>
            </div>
            <button onClick={clearHistory} className="flex items-center gap-1 text-xs text-text-secondary hover:text-accent-red transition-colors">
              <Trash2 size={12} /> Effacer
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((h) => (
              <div key={h.timestamp} className="flex items-center gap-1 group">
                <button onClick={() => handleSearch(h.text)} className="px-3 py-1.5 bg-primary-light text-text-secondary rounded-full text-sm hover:text-text-primary transition-colors">
                  {h.text}
                </button>
                <button onClick={() => removeHistoryItem(h.text)} className="text-text-secondary hover:text-accent-red opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      <SearchResultsList results={results} loading={loading} query={query} />
    </div>
  )
}

import { useState } from 'react'
import { X } from 'lucide-react'
import { messagingService } from '../services/messagingService'
import { useQueryClient } from '@tanstack/react-query'

interface NewConversationModalProps {
  onClose: () => void
}

export function NewConversationModal({ onClose }: NewConversationModalProps) {
  const [ids, setIds] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const participantIds = ids.split(',').map((s) => parseInt(s.trim())).filter((n) => !isNaN(n))
    if (participantIds.length === 0) {
      setError('Entrez au moins un ID utilisateur valide')
      return
    }
    setLoading(true)
    try {
      await messagingService.createConversation(participantIds)
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      onClose()
    } catch {
      setError('Erreur lors de la création de la conversation')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-secondary-dark rounded-xl p-6 w-full max-w-md border border-[rgba(255,255,255,0.08)] shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-bold text-text-primary">Nouvelle conversation</h3>
          <button onClick={onClose} className="p-1 text-text-secondary hover:text-text-primary">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">ID des participants (séparés par des virgules)</label>
            <input
              value={ids}
              onChange={(e) => setIds(e.target.value)}
              placeholder="ex: 2, 5, 8"
              className="w-full px-3 py-2 bg-primary-dark text-sm text-text-primary placeholder-text-secondary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red"
            />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex items-center gap-2 justify-end">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-medium bg-accent-red text-white rounded-lg hover:bg-[#d63a52] disabled:opacity-50">
              {loading ? 'Création...' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

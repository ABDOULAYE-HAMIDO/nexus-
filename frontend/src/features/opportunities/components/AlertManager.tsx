import { useState } from 'react'
import { Bell, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useForm } from 'react-hook-form'
import { JobAlert } from '../types'

interface AlertManagerProps {
  alerts: JobAlert[]
  onCreate: (data: Partial<JobAlert>) => void
  onDelete: (id: number) => void
}

export function AlertManager({ alerts, onCreate, onDelete }: AlertManagerProps) {
  const [showCreate, setShowCreate] = useState(false)
  const { register, handleSubmit, reset } = useForm<Partial<JobAlert>>()

  const handleCreate = (data: Partial<JobAlert>) => {
    onCreate(data)
    reset()
    setShowCreate(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-text-primary flex items-center gap-2">
          <Bell size={16} /> Mes alertes
        </h3>
        <Button variant="ghost" size="sm" icon={<Plus size={14} />} onClick={() => setShowCreate(true)}>
          Ajouter
        </Button>
      </div>
      {alerts.length === 0 && (
        <p className="text-sm text-text-secondary">Aucune alerte configurée</p>
      )}
      <div className="space-y-2">
        {alerts.map((alert) => (
          <div key={alert.id} className="flex items-center justify-between bg-primary-dark rounded-lg px-3 py-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-text-primary truncate">{alert.keywords.join(', ') || 'Tous les mots-clés'}</p>
              <p className="text-xs text-text-secondary">{alert.location || 'Toutes les localisations'}</p>
            </div>
            <button onClick={() => onDelete(alert.id)} className="p-1 text-text-secondary hover:text-red-500">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Nouvelle alerte" size="sm">
        <form onSubmit={handleSubmit(handleCreate)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Mots-clés (séparés par des virgules)</label>
            <input {...register('keywords')} placeholder="React, TypeScript, Node.js" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Localisation</label>
            <input {...register('location')} placeholder="Paris, Remote" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Annuler</Button>
            <Button type="submit">Créer</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

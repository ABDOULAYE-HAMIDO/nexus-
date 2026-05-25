import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'

interface PrivacyTabProps {
  initial?: {
    profile_visibility?: string
    followers_visibility?: string
    activity_visibility?: string
    show_online_status?: boolean
    allow_messages?: string
    allow_search_indexing?: boolean
  }
  onSubmit: (data: Record<string, unknown>) => void
  onCancel: () => void
}

export function PrivacyTab({ initial, onSubmit, onCancel }: PrivacyTabProps) {
  const { register, handleSubmit } = useForm<Record<string, string | boolean>>({ defaultValues: initial })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm text-text-secondary mb-1">Qui peut voir mon profil ?</label>
        <select {...register('profile_visibility')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
          <option value="public">Tout le monde</option>
          <option value="members">Membres NEXUS uniquement</option>
          <option value="followers">Mes abonnés uniquement</option>
          <option value="private">Moi seul</option>
        </select>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Qui peut voir mes abonnements ?</label>
        <select {...register('followers_visibility')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
          <option value="public">Tout le monde</option>
          <option value="followers">Mes abonnés</option>
          <option value="private">Moi seul</option>
        </select>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Qui peut voir mon activité récente ?</label>
        <select {...register('activity_visibility')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
          <option value="public">Tout le monde</option>
          <option value="followers">Mes abonnés</option>
          <option value="private">Moi seul</option>
        </select>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Qui peut m'envoyer des messages ?</label>
        <select {...register('allow_messages')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
          <option value="everyone">Tout le monde</option>
          <option value="followers">Mes abonnés</option>
          <option value="none">Personne</option>
        </select>
      </div>
      <div className="space-y-3">
        {[
          { name: 'show_online_status', label: 'Afficher le statut "En ligne"' },
          { name: 'allow_search_indexing', label: "Autoriser l'indexation par les moteurs de recherche" },
        ].map(({ name, label }) => (
          <label key={name} className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-text-primary">{label}</span>
            <input type="checkbox" {...register(name)} className="accent-accent-red w-4 h-4" />
          </label>
        ))}
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-[rgba(255,255,255,0.08)]">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

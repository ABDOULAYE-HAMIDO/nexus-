import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Experience } from '../../types'

interface ExperienceFormProps {
  initial?: Experience
  onSubmit: (data: Partial<Experience>) => void
  onCancel: () => void
}

export function ExperienceForm({ initial, onSubmit, onCancel }: ExperienceFormProps) {
  const { register, handleSubmit } = useForm({ defaultValues: initial || { is_current: false } })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm text-text-secondary mb-1">Titre</label>
        <input {...register('title', { required: true })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Entreprise</label>
        <input {...register('company', { required: true })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">Date de début</label>
          <input type="date" {...register('start_date', { required: true })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Date de fin</label>
          <input type="date" {...register('end_date')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" {...register('is_current')} id="is_current" />
        <label htmlFor="is_current" className="text-sm text-text-secondary">Poste actuel</label>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Description</label>
        <textarea {...register('description')} rows={3} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

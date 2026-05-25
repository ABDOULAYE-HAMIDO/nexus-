import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Education } from '../../types'

interface EducationFormProps {
  initial?: Education
  onSubmit: (data: Partial<Education>) => void
  onCancel: () => void
}

export function EducationForm({ initial, onSubmit, onCancel }: EducationFormProps) {
  const { register, handleSubmit } = useForm({ defaultValues: initial || {} })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm text-text-secondary mb-1">École / Université</label>
        <input {...register('school', { required: true })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Diplôme</label>
        <input {...register('degree', { required: true })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Domaine</label>
        <input {...register('field')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">Année de début</label>
          <input type="number" {...register('start_year', { required: true })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Année de fin</label>
          <input type="number" {...register('end_year')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

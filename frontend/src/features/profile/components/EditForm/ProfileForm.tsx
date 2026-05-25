import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { EditProfilePayload } from '../../types'

interface ProfileFormProps {
  initial?: EditProfilePayload
  onSubmit: (data: EditProfilePayload) => void
  onCancel: () => void
}

export function ProfileForm({ initial, onSubmit, onCancel }: ProfileFormProps) {
  const { register, handleSubmit } = useForm({ defaultValues: initial })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm text-text-secondary mb-1">Nom d'affichage</label>
        <input {...register('display_name')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Titre</label>
        <input {...register('headline')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Bio</label>
        <textarea {...register('bio_short')} rows={4} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Localisation</label>
        <input {...register('location')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Site web</label>
        <input {...register('website')} type="url" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">LinkedIn</label>
        <input {...register('linkedin_url')} type="url" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">GitHub</label>
        <input {...register('github_url')} type="url" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Twitter</label>
        <input {...register('twitter_url')} type="url" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

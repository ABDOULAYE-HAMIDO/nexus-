import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'

interface InfoTabProps {
  initial?: {
    first_name?: string
    last_name?: string
    username?: string
    birth_date?: string
    gender?: string
    pronouns?: string
    language?: string
    languages_spoken?: string[]
    bio_short?: string
    bio_long?: string
    headline?: string
  }
  onSubmit: (data: Record<string, unknown>) => void
  onCancel: () => void
}

const pronounOptions = [
  { value: 'il', label: 'il/lui' },
  { value: 'elle', label: 'elle/la' },
  { value: 'iel', label: 'iel' },
  { value: 'other', label: 'Autre (précisez)' },
]

const languageOptions = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'Anglais' },
  { value: 'ar', label: 'Arabe' },
  { value: 'es', label: 'Espagnol' },
  { value: 'de', label: 'Allemand' },
  { value: 'it', label: 'Italien' },
  { value: 'pt', label: 'Portugais' },
  { value: 'ru', label: 'Russe' },
  { value: 'zh', label: 'Chinois' },
  { value: 'ja', label: 'Japonais' },
]

export function InfoTab({ initial, onSubmit, onCancel }: InfoTabProps) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: initial })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">Prénom *</label>
          <input {...register('first_name', { required: 'Prénom requis', maxLength: 50 })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          {errors.first_name && <p className="text-xs text-accent-red mt-1">{errors.first_name.message as string}</p>}
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Nom *</label>
          <input {...register('last_name', { required: 'Nom requis', maxLength: 50 })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          {errors.last_name && <p className="text-xs text-accent-red mt-1">{errors.last_name.message as string}</p>}
        </div>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">@username (3-30 car., lettres/chiffres/tirets)</label>
        <input {...register('username', { pattern: { value: /^[a-zA-Z0-9_-]{3,30}$/, message: 'Format invalide (3-30 car., lettres, chiffres, tirets)' } })} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        {errors.username && <p className="text-xs text-accent-red mt-1">{errors.username.message as string}</p>}
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Titre professionnel</label>
        <input {...register('headline', { maxLength: 80 })} placeholder="Data Scientist | Philosophe" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Biographie courte</label>
        <textarea {...register('bio_short', { maxLength: 160 })} rows={2} maxLength={160} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" placeholder="Affichée dans les résultats de recherche (max 160 car.)" />
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Biographie longue</label>
        <textarea {...register('bio_long', { maxLength: 1000 })} rows={4} maxLength={1000} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" placeholder="Visible sur la page profil (max 1000 car.)" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">Date de naissance</label>
          <input type="date" {...register('birth_date')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Genre</label>
          <input {...register('gender')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" placeholder="Optionnel" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">Pronoms</label>
          <select {...register('pronouns')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
            <option value="">Non spécifié</option>
            {pronounOptions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Langue principale</label>
          <select {...register('language')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
            {languageOptions.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Langues parlées (max 10)</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-1">
          {languageOptions.map((lang) => (
            <label key={lang.value} className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
              <input type="checkbox" value={lang.value} {...register('languages_spoken')} className="accent-accent-red" />
              {lang.label}
            </label>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-[rgba(255,255,255,0.08)]">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

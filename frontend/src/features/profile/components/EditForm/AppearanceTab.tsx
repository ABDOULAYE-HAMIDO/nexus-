import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { clsx } from 'clsx'

interface AppearanceTabProps {
  initial?: {
    accent_color?: string
    profile_layout?: string
    name_font?: string
    theme?: string
  }
  onSubmit: (data: Record<string, unknown>) => void
  onCancel: () => void
  isPremium?: boolean
}

const accentColors = [
  { value: '#E94560', label: 'Rouge NEXUS' },
  { value: '#0F3460', label: 'Bleu profond' },
  { value: '#F5A623', label: 'Or' },
  { value: '#38A169', label: 'Vert' },
  { value: '#8B5CF6', label: 'Violet' },
  { value: '#EC4899', label: 'Rose' },
  { value: '#06B6D4', label: 'Cyan' },
]

export function AppearanceTab({ initial, onSubmit, onCancel, isPremium }: AppearanceTabProps) {
  const { register, handleSubmit, watch, setValue } = useForm({ defaultValues: initial })
  const selectedColor = watch('accent_color') || '#E94560'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm text-text-secondary mb-3">Couleur d'accent du profil</label>
        <div className="flex flex-wrap gap-3">
          {accentColors.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setValue('accent_color', c.value)}
              className={clsx(
                'w-10 h-10 rounded-full border-2 transition-all',
                selectedColor === c.value ? 'border-text-primary scale-110' : 'border-transparent'
              )}
              style={{ backgroundColor: c.value }}
              title={c.label}
            />
          ))}
          {isPremium && (
            <div className="flex items-center gap-2 ml-2">
              <label className="text-xs text-text-secondary">Couleur libre (Premium) :</label>
              <input type="color" {...register('accent_color')} className="w-10 h-10 rounded cursor-pointer" />
            </div>
          )}
        </div>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Style de mise en page du profil</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'classic', label: 'Classique', desc: 'Colonne unique' },
            { value: 'grid', label: 'Grille', desc: 'Vue en mosaïque' },
            { value: 'magazine', label: 'Magazine', desc: '2 colonnes asymétriques' },
          ].map((layout) => (
            <label key={layout.value} className={clsx(
              'flex flex-col items-center gap-1 p-4 rounded-lg border cursor-pointer transition-all',
              watch('profile_layout') === layout.value ? 'border-accent-red bg-accent-red/5' : 'border-[rgba(255,255,255,0.08)] bg-primary-dark hover:border-accent-red/30'
            )}>
              <input type="radio" value={layout.value} {...register('profile_layout')} className="sr-only" />
              <span className="text-sm font-medium text-text-primary">{layout.label}</span>
              <span className="text-xs text-text-secondary">{layout.desc}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Police du nom d'affichage</label>
        <div className="flex gap-3">
          {[
            { value: 'playfair', label: 'Playfair Display', style: 'font-serif' },
            { value: 'georgia', label: 'Georgia', style: 'font-serif' },
            { value: 'inter', label: 'Inter', style: 'font-sans' },
          ].map((font) => (
            <label key={font.value} className={clsx(
              'flex-1 p-3 rounded-lg border cursor-pointer text-center transition-all',
              watch('name_font') === font.value ? 'border-accent-red bg-accent-red/5' : 'border-[rgba(255,255,255,0.08)] bg-primary-dark hover:border-accent-red/30'
            )}>
              <input type="radio" value={font.value} {...register('name_font')} className="sr-only" />
              <span className={clsx('text-sm font-bold text-text-primary', font.style)}>{font.label}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm text-text-secondary mb-1">Thème de la page profil</label>
        <select {...register('theme')} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
          <option value="system">Identique au site (automatique)</option>
          <option value="dark">Sombre fixe</option>
          <option value="light">Clair fixe</option>
        </select>
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-[rgba(255,255,255,0.08)]">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

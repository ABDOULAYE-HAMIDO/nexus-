import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Globe, Linkedin, Twitter, Github, Youtube } from 'lucide-react'

interface SocialLinksTabProps {
  initial?: {
    website?: string
    linkedin_url?: string
    twitter_url?: string
    github_url?: string
    youtube_url?: string
    researchgate_url?: string
    custom_link_1_label?: string
    custom_link_1_url?: string
    custom_link_2_label?: string
    custom_link_2_url?: string
  }
  onSubmit: (data: Record<string, unknown>) => void
  onCancel: () => void
}

export function SocialLinksTab({ initial, onSubmit, onCancel }: SocialLinksTabProps) {
  const { register, handleSubmit } = useForm<Record<string, string>>({ defaultValues: initial })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-text-primary">Réseaux principaux</h3>
        {[
          { icon: Globe, name: 'website', label: 'Site web personnel', placeholder: 'https://mon-site.com' },
          { icon: Linkedin, name: 'linkedin_url', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/monprofil' },
          { icon: Twitter, name: 'twitter_url', label: 'Twitter / X', placeholder: 'https://twitter.com/@moncompte' },
          { icon: Github, name: 'github_url', label: 'GitHub', placeholder: 'https://github.com/moncompte' },
          { icon: Youtube, name: 'youtube_url', label: 'YouTube', placeholder: 'https://youtube.com/@machaine' },
        ].map(({ icon: Icon, name, label, placeholder }) => (
          <div key={name}>
            <label className="block text-sm text-text-secondary mb-1 flex items-center gap-1.5"><Icon size={14} />{label}</label>
            <input type="url" {...register(name)} placeholder={placeholder} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
          </div>
        ))}
        <div>
          <label className="block text-sm text-text-secondary mb-1">ResearchGate / Academia.edu</label>
          <input type="url" {...register('researchgate_url')} placeholder="https://researchgate.net/profile/..." className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
      </div>
      <div className="pt-4 border-t border-[rgba(255,255,255,0.08)] space-y-4">
        <h3 className="text-sm font-medium text-text-primary">Liens personnalisés</h3>
        {[1, 2].map((n) => (
          <div key={n} className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-text-secondary mb-1">Libellé {n}</label>
              <input {...register(`custom_link_${n}_label`)} placeholder="Mon portfolio" className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1">URL {n}</label>
              <input type="url" {...register(`custom_link_${n}_url`)} placeholder="https://..." className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-[rgba(255,255,255,0.08)]">
        <Button variant="ghost" type="button" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

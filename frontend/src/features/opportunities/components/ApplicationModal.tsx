import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface ApplicationModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { cover_letter: string; cv_url?: string; portfolio_url?: string }) => void
  loading?: boolean
  offerTitle: string
}

type ApplicationFormValues = {
  cover_letter: string
  cv_url?: string
  portfolio_url?: string
}

export function ApplicationModal({ isOpen, onClose, onSubmit, loading, offerTitle }: ApplicationModalProps) {
  const { register, handleSubmit } = useForm<ApplicationFormValues>()

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Postuler" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        <p className="text-sm text-text-secondary">Postuler pour : <span className="font-medium text-text-primary">{offerTitle}</span></p>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Lettre de motivation *</label>
          <textarea {...register('cover_letter', { required: true })} rows={6} className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" placeholder="Expliquez pourquoi vous êtes le candidat idéal..." />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">URL du CV</label>
          <input {...register('cv_url')} type="url" placeholder="https://..." className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">URL du portfolio</label>
          <input {...register('portfolio_url')} type="url" placeholder="https://..." className="w-full bg-primary-dark text-text-primary rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Annuler</Button>
          <Button type="submit" loading={loading}>Envoyer ma candidature</Button>
        </div>
      </form>
    </Modal>
  )
}

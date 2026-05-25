import { useState } from 'react'
import { Briefcase } from 'lucide-react'
import { JobOfferCard } from '../components/JobOfferCard'
import { CreateOfferModal } from '../components/CreateOfferModal'
import { AlertManager } from '../components/AlertManager'
import { useJobOffers, useCreateOffer, useJobAlerts, useCreateAlert, useDeleteAlert } from '../hooks/useOpportunities'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { PageLoading } from '@/components/ui/PageLoading'
import { JobAlert, JobOffer } from '../types'

export default function OpportunitiesPage() {
  const [showCreate, setShowCreate] = useState(false)
  const { data, isLoading, isError, refetch } = useJobOffers()
  const { data: alertsRaw } = useJobAlerts()
  const createOffer = useCreateOffer()
  const createAlert = useCreateAlert()
  const deleteAlert = useDeleteAlert()

  const offers: JobOffer[] = data ?? []
  const alerts: JobAlert[] = alertsRaw ?? []

  if (isLoading) return <PageLoading />
  if (isError) return <ErrorState title="Erreur de chargement" message="Impossible de charger les offres." onRetry={() => refetch()} />

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-text-primary">Opportunités</h1>
        <Button icon={<Briefcase size={16} />} onClick={() => setShowCreate(true)}>Publier une offre</Button>
      </div>
      <AlertManager
        alerts={alerts}
        onCreate={(data) => createAlert.mutate(data)}
        onDelete={(id) => deleteAlert.mutate(id)}
      />
      {offers.length === 0 ? (
        <EmptyState icon={Briefcase} title="Aucune offre pour le moment" description="Soyez le premier à publier une opportunité !" actionLabel="Publier une offre" onAction={() => setShowCreate(true)} />
      ) : (
        <div className="space-y-4">
          {offers.map((offer: JobOffer) => (
            <JobOfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}
      <CreateOfferModal isOpen={showCreate} onClose={() => setShowCreate(false)} onSubmit={(data) => createOffer.mutate(data, { onSuccess: () => setShowCreate(false) })} loading={createOffer.isPending} />
    </div>
  )
}

import { useState } from 'react'
import { MembershipPlans } from '../components/MembershipPlans'
import { usePlans, useCreateCheckout, useCreatePortal } from '../hooks/usePremium'
import { Plan } from '../types'
import { Crown, AlertTriangle } from 'lucide-react'
import { PageLoading } from '@/components/ui/PageLoading'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'

export default function PremiumPage() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const { data: plans, isLoading, isError, refetch } = usePlans()
  const checkout = useCreateCheckout()
  const portal = useCreatePortal()
  const [subscribeError, setSubscribeError] = useState<string | null>(null)

  const handleSubscribe = async () => {
    if (!selectedPlan) return
    setSubscribeError(null)
    try {
      const result = await checkout.mutateAsync(selectedPlan.id)
      if (result.checkout_url) {
        window.location.href = result.checkout_url
      }
    } catch {
      setSubscribeError('Erreur lors de la création du paiement. Veuillez réessayer.')
    }
  }

  const handleManageSubscription = async () => {
    try {
      const result = await portal.mutateAsync()
      if (result.portal_url) {
        window.location.href = result.portal_url
      }
    } catch {
      setSubscribeError('Erreur d\'accès au portail de gestion.')
    }
  }

  if (isLoading) return <PageLoading />
  if (isError) return <ErrorState title="Erreur de chargement" message="Impossible de charger les offres." onRetry={() => refetch()} />

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <Crown size={40} className="text-gold mx-auto mb-4" />
        <h1 className="text-3xl font-display font-bold text-text-primary">Premium</h1>
        <p className="text-text-secondary mt-2">Débloquez toutes les fonctionnalités de Nexus</p>
      </div>
      {plans && plans.length > 0 ? (
        <MembershipPlans
          plans={plans}
          selectedPlan={selectedPlan}
          onSelect={setSelectedPlan}
          onSubscribe={handleSubscribe}
          onManageSubscription={handleManageSubscription}
          checkoutLoading={checkout.isPending}
        />
      ) : (
        <EmptyState icon={Crown} title="Aucune offre disponible" description="Les offres premium seront bientôt disponibles." />
      )}
      {subscribeError && (
        <p className="flex items-center justify-center gap-1 text-sm text-red-500 mt-4">
          <AlertTriangle size={14} />
          {subscribeError}
        </p>
      )}
    </div>
  )
}

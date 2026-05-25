import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/shared/Badge'
import { useAuth } from '@/hooks/useAuth'
import apiClient from '@/services/apiClient'
import {
  Crown,
  CreditCard,
  FileText,
  ArrowUpRight,
  Trash2,
  Check,
  Loader2,
} from 'lucide-react'

interface ApiInvoice {
  id: number
  amount_paid: number
  currency: string
  status: string
  invoice_pdf: string
  created_at: string
}

interface PaymentMethod {
  id: string
  brand: string
  last4: string
  exp_month: number
  exp_year: number
  is_default: boolean
}

const planFeatures: string[] = [
  'Posts & articles illimités',
  'Messagerie privée : 20 conversations/jour',
  'Communautés : max 5',
  'Upload vidéo : max 50 Mo',
  'Documents partagés : non',
]

function formatAmount(cents: number, currency: string): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(cents / 100)
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  }).format(new Date(iso))
}

export default function SubscriptionSection() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [showCancelDialog, setShowCancelDialog] = useState(false)

  const { data: invoices = [] } = useQuery<ApiInvoice[]>({
    queryKey: ['invoices'],
    queryFn: async () => {
      const { data } = await apiClient.get('/premium/invoices/')
      return data
    },
  })

  const { data: paymentMethods = [], isLoading: loadingCards } = useQuery<PaymentMethod[]>({
    queryKey: ['payment-methods'],
    queryFn: async () => {
      const { data } = await apiClient.get('/premium/payment-methods/')
      return data
    },
  })

  const cancelMutation = useMutation({
    mutationFn: () => apiClient.post('/premium/subscription/cancel/'),
    onSuccess: () => setShowCancelDialog(false),
  })

  const statusBadge = user?.is_premium ? (
    <Badge variant="premium">Premium</Badge>
  ) : (
    <Badge variant="secondary">Gratuit</Badge>
  )

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-display font-bold text-text-primary mb-1">Abonnement & Facturation</h2>
        <p className="text-sm text-text-secondary">Gérez votre abonnement et vos méthodes de paiement</p>
      </div>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Crown size={18} className={user?.is_premium ? 'text-gold' : 'text-text-secondary'} />
          Plan actuel
        </h3>
        <div className="bg-primary-dark rounded-lg p-5 border border-[rgba(255,255,255,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-lg font-display font-bold text-text-primary">
                {user?.is_premium ? 'Premium' : 'Gratuit'}
              </p>
              <p className="text-text-secondary text-sm mt-1">{statusBadge}</p>
            </div>
            {!user?.is_premium && (
              <Button
                variant="primary"
                size="sm"
                icon={<ArrowUpRight size={16} />}
                onClick={() => navigate('/premium')}
              >
                Upgrade to Premium
              </Button>
            )}
          </div>
          <div className="space-y-2">
            {planFeatures.map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-text-secondary">
                <Check size={14} className="text-green-400 shrink-0" />
                {f}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <CreditCard size={18} className="text-accent-red" />
          Moyens de paiement
        </h3>
        {loadingCards ? (
          <div className="flex items-center gap-2 text-text-secondary text-sm">
            <Loader2 size={16} className="animate-spin" />
            Chargement...
          </div>
        ) : paymentMethods.length === 0 ? (
          <p className="text-text-secondary text-sm">Aucun moyen de paiement enregistré</p>
        ) : (
          <div className="space-y-2">
            {paymentMethods.map((card) => (
              <div key={card.id} className="flex items-center justify-between py-2 px-3 bg-primary-dark rounded-lg">
                <div className="flex items-center gap-3">
                  <CreditCard size={18} className="text-text-secondary" />
                  <div>
                    <p className="text-text-primary text-sm">
                      {card.brand} &bull;&bull;&bull;&bull; {card.last4}
                    </p>
                    <p className="text-text-secondary text-xs">
                      Expire {card.exp_month.toString().padStart(2, '0')}/{card.exp_year}
                      {card.is_default && ' · Par défaut'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4">
          <Button
            variant="secondary"
            size="sm"
            icon={<CreditCard size={16} />}
            onClick={() => window.open('https://billing.stripe.com', '_blank')}
          >
            Gérer (Stripe Customer Portal)
          </Button>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <FileText size={18} className="text-accent-red" />
          Historique des factures
        </h3>
        {invoices.length === 0 ? (
          <p className="text-text-secondary text-sm">Aucune facture pour le moment</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.08)]">
                  <th className="text-left py-2 px-3 text-text-secondary font-body font-medium">Date</th>
                  <th className="text-left py-2 px-3 text-text-secondary font-body font-medium">Montant</th>
                  <th className="text-left py-2 px-3 text-text-secondary font-body font-medium">Statut</th>
                  <th className="text-right py-2 px-3 text-text-secondary font-body font-medium">Facture</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-[rgba(255,255,255,0.05)]">
                    <td className="py-3 px-3 text-text-primary">{formatDate(inv.created_at)}</td>
                    <td className="py-3 px-3 text-text-primary">{formatAmount(inv.amount_paid, inv.currency)}</td>
                    <td className="py-3 px-3">
                      <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'open' ? 'warning' : 'error'}>
                        {inv.status === 'paid' ? 'Payée' : inv.status === 'open' ? 'En attente' : 'Échouée'}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!inv.invoice_pdf}
                        onClick={() => window.open(inv.invoice_pdf, '_blank')}
                      >
                        Télécharger
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {user?.is_premium && (
        <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
          <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Trash2 size={18} className="text-red-500" />
            Annuler l'abonnement
          </h3>
          <p className="text-text-secondary text-sm mb-4">
            Vous perdrez l'accès aux fonctionnalités Premium à la fin de la période de facturation en cours.
          </p>
          <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={() => setShowCancelDialog(true)}>
            Annuler l'abonnement
          </Button>
        </section>
      )}

      <Modal isOpen={showCancelDialog} onClose={() => setShowCancelDialog(false)} size="sm">
        <div className="p-6 text-center">
          <Trash2 size={32} className="text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-display font-bold text-text-primary mb-2">Annuler l'abonnement ?</h3>
          <p className="text-sm text-text-secondary mb-6">
            Vous conserverez l'accès aux fonctionnalités Premium jusqu'à la fin de la période en cours. Aucun remboursement ne sera effectué.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="ghost" onClick={() => setShowCancelDialog(false)}>Conserver</Button>
            <Button
              variant="danger"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              Confirmer l'annulation
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

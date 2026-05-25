import { clsx } from 'clsx'
import { Check, Crown, Building2, ExternalLink, Sparkles, Table2, LayoutGrid } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Plan } from '../types'
import { useState } from 'react'

interface MembershipPlansProps {
  plans: Plan[]
  selectedPlan: Plan | null
  onSelect: (plan: Plan) => void
  onSubscribe: () => void
  onManageSubscription: () => void
  checkoutLoading?: boolean
}

const planIcons: Record<string, typeof Crown> = {
  free: Sparkles,
  premium_monthly: Crown,
  premium_yearly: Crown,
  organization_monthly: Building2,
  organization_yearly: Building2,
}

const planColors: Record<string, string> = {
  free: 'bg-primary-dark',
  premium_monthly: 'bg-gold/20',
  premium_yearly: 'bg-gold/20',
  organization_monthly: 'bg-accent-blue/20',
  organization_yearly: 'bg-accent-blue/20',
}

const iconColors: Record<string, string> = {
  free: 'text-text-secondary',
  premium_monthly: 'text-gold',
  premium_yearly: 'text-gold',
  organization_monthly: 'text-accent-blue',
  organization_yearly: 'text-accent-blue',
}

const popularPlans = new Set(['premium_monthly'])

const freePlan: Plan = {
  id: 'free',
  name: 'Free',
  price: 0,
  features: [
    'Posts & articles: Illimité',
    'Messagerie: 20 conv/j',
    'Communautés: Max 5',
    'Upload vidéo: Max 50 Mo',
  ],
}

const comparisonFeatures = [
  { label: 'Posts & articles', free: 'Illimité', premium: 'Illimité', org: 'Illimité' },
  { label: 'Messagerie', free: '20 conv/j', premium: 'Illimité', org: 'Illimité' },
  { label: 'Communautés', free: 'Max 5', premium: 'Illimité', org: 'Illimité' },
  { label: 'Upload vidéo', free: 'Max 50 Mo', premium: 'Max 500 Mo', org: 'Max 2 Go' },
  { label: 'Badge', free: '—', premium: 'Badge Premium', org: 'Badge Organisation' },
]

export function MembershipPlans({ plans, selectedPlan, onSelect, onSubscribe, onManageSubscription, checkoutLoading }: MembershipPlansProps) {
  const [showTable, setShowTable] = useState(false)
  const allPlans = plans.some((p) => p.id === 'free') ? plans : [freePlan, ...plans]
  const filtered = allPlans

  if (showTable) {
    return (
      <div>
        <div className="flex justify-end mb-4">
          <button onClick={() => setShowTable(false)} className="flex items-center gap-1.5 text-sm text-accent-blue hover:underline">
            <LayoutGrid size={16} /> Voir en cartes
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.08)]">
                <th className="py-3 pr-4 text-text-secondary font-medium">Fonctionnalité</th>
                <th className="py-3 px-4 text-text-primary font-semibold">Free</th>
                <th className="py-3 px-4 text-gold font-semibold">Premium</th>
                <th className="py-3 px-4 text-accent-blue font-semibold">Organization</th>
              </tr>
            </thead>
            <tbody>
              {comparisonFeatures.map((feat) => (
                <tr key={feat.label} className="border-b border-[rgba(255,255,255,0.06)]">
                  <td className="py-3 pr-4 text-text-primary">{feat.label}</td>
                  <td className="py-3 px-4 text-text-secondary">{feat.free}</td>
                  <td className="py-3 px-4 text-text-secondary">{feat.premium}</td>
                  <td className="py-3 px-4 text-text-secondary">{feat.org}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setShowTable(true)} className="flex items-center gap-1.5 text-sm text-accent-blue hover:underline">
          <Table2 size={16} /> Voir en tableau
        </button>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {filtered.map((plan) => {
          const Icon = planIcons[plan.id] || Crown
          return (
            <div
              key={plan.id}
              onClick={() => onSelect(plan)}
              className={clsx(
                'relative bg-secondary-dark rounded-xl p-6 border cursor-pointer transition-all',
                selectedPlan?.id === plan.id ? 'border-accent-red ring-1 ring-accent-red' : 'border-[rgba(255,255,255,0.08)] hover:border-accent-red/30'
              )}
            >
              {popularPlans.has(plan.id) && (
                <span className="absolute -top-2.5 right-4 px-3 py-0.5 bg-gold text-black text-xs font-bold rounded-full">
                  Populaire
                </span>
              )}
              <div className="flex items-center gap-3 mb-4">
                <div className={clsx('p-2 rounded-lg', planColors[plan.id] || 'bg-primary-dark')}>
                  <Icon size={24} className={iconColors[plan.id] || 'text-text-secondary'} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-text-primary">{plan.name}</h3>
                  <p className="text-2xl font-bold text-text-primary">
                    {plan.price}€
                    {plan.interval && <span className="text-sm font-normal text-text-secondary">/{plan.interval === 'month' ? 'mois' : 'an'}</span>}
                  </p>
                </div>
              </div>
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-text-secondary">
                    <Check size={16} className="text-green-500 shrink-0 mt-0.5" /> {feature}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      <Button fullWidth size="lg" className="mt-6" loading={checkoutLoading} onClick={onSubscribe} disabled={!selectedPlan}>
        {selectedPlan ? `S'abonner — ${selectedPlan.price}€` : 'Sélectionnez un plan'}
      </Button>
      <div className="text-center mt-4">
        <button onClick={onManageSubscription} className="text-sm text-accent-blue hover:underline inline-flex items-center gap-1">
          Gérer mon abonnement <ExternalLink size={12} />
        </button>
      </div>
    </div>
  )
}

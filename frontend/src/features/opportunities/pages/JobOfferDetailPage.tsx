import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { MapPin, Briefcase, Eye, Users, Calendar, Bookmark, Share2, User, GraduationCap, UsersRound } from 'lucide-react'
import { Badge } from '@/components/shared/Badge'
import { Button } from '@/components/ui/Button'
import { ApplicationModal } from '../components/ApplicationModal'
import { JobOfferCard } from '../components/JobOfferCard'
import { useJobOffer, useApply, useSaveOffer, useUnsaveOffer, useSimilarOffers } from '../hooks/useOpportunities'
import { JobOffer, OfferType } from '../types'

const offerTypeLabels: Record<OfferType, string> = {
  cdi: 'CDI',
  cdd: 'CDD',
  stage: 'Stage / Alternance',
  freelance: 'Freelance / Mission',
  collaboration: 'Collaboration',
  grant: 'Bourse / Financement',
  mentoring: 'Mentorat',
  call: 'Appel à contributions',
}

export default function JobOfferDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [showApply, setShowApply] = useState(false)
  const { data: offer, isLoading } = useJobOffer(Number(id))
  const apply = useApply()
  const [isSaved, setIsSaved] = useState(false)
  const saveOffer = useSaveOffer()
  const unsaveOffer = useUnsaveOffer()
  const { data: similarData } = useSimilarOffers(Number(id))
  const similarOffers = Array.isArray(similarData) ? similarData : (similarData as { results?: JobOffer[] } | undefined)?.results ?? []

  useEffect(() => {
    if (offer) {
      setIsSaved(offer.is_saved ?? false)
    }
  }, [offer])

  const handleToggleSave = () => {
    if (isSaved) {
      unsaveOffer.mutate(Number(id), { onSuccess: () => setIsSaved(false) })
    } else {
      saveOffer.mutate(Number(id), { onSuccess: () => setIsSaved(true) })
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="h-64 bg-secondary-dark rounded-xl animate-pulse" />
      </div>
    )
  }

  if (!offer) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center text-text-secondary">
        Offre introuvable
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-secondary-dark rounded-xl border border-[rgba(255,255,255,0.08)] p-6 space-y-4">
        <div className="flex items-start gap-4">
          {offer.logo && (
            <img src={offer.logo} alt={offer.organization} className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-primary-dark" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-2xl font-display font-bold text-text-primary truncate">{offer.title}</h1>
                <p className="text-text-secondary mt-1">{offer.organization}</p>
                {offer.author_username && (
                  <Link to={`/profile/${offer.author_username}`} className="flex items-center gap-1 text-sm text-accent-red hover:underline mt-1">
                    <User size={14} /> Voir le profil de l'employeur
                  </Link>
                )}
              </div>
              <Badge variant={offer.offer_type === 'cdi' || offer.offer_type === 'cdd' ? 'primary' : 'secondary'} size="sm" className="flex-shrink-0">
                {offerTypeLabels[offer.offer_type] || offer.offer_type}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
          {offer.location && <span className="flex items-center gap-1"><MapPin size={14} />{offer.location}</span>}
          {offer.remote && <Badge variant="secondary" size="sm">{{ full: 'Full remote', hybrid: 'Hybride', onsite: 'Présentiel' }[offer.remote] || offer.remote}</Badge>}
          {offer.salary && <span className="flex items-center gap-1"><Briefcase size={14} />{offer.salary}</span>}
          {offer.education_level && <span className="flex items-center gap-1"><GraduationCap size={14} />{offer.education_level}</span>}
          {offer.positions_count > 1 && <span className="flex items-center gap-1"><UsersRound size={14} />{offer.positions_count} postes</span>}
          <span className="flex items-center gap-1"><Eye size={14} />{offer.views_count} vues</span>
          <span className="flex items-center gap-1"><Users size={14} />{offer.applications_count} candidature{offer.applications_count > 1 ? 's' : ''}</span>
          {offer.deadline && (
            <span className={clsx('flex items-center gap-1', new Date(offer.deadline) < new Date() ? 'text-accent-red' : '')}>
              <Calendar size={14} />Limite: {new Date(offer.deadline).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>
        <div className="pt-4 border-t border-[rgba(255,255,255,0.08)]">
          <h3 className="font-medium text-text-primary mb-2">Description</h3>
          <p className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">{offer.description}</p>
        </div>
        {offer.skills_required && offer.skills_required.length > 0 && (
          <div className="pt-4 border-t border-[rgba(255,255,255,0.08)]">
            <h3 className="font-medium text-text-primary mb-2">Compétences requises</h3>
            <div className="flex flex-wrap gap-2">
              {offer.skills_required.map((skill) => (
                <span key={skill} className="px-3 py-1 bg-primary-dark text-text-secondary rounded-lg text-sm">{skill}</span>
              ))}
            </div>
          </div>
        )}
        <div className="flex gap-2 pt-2">
          <Button variant="ghost" onClick={handleToggleSave} loading={saveOffer.isPending || unsaveOffer.isPending}>
            <Bookmark size={16} className={isSaved ? 'fill-current' : ''} />
            {isSaved ? 'Sauvegardé' : 'Sauvegarder'}
          </Button>
          <Button variant="ghost" onClick={handleShare}>
            <Share2 size={16} />
            Partager
          </Button>
          <Button fullWidth onClick={() => setShowApply(true)} className="flex-1">
            Postuler
          </Button>
        </div>
      </div>
      {similarOffers.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-display font-bold text-text-primary mb-4">Offres similaires</h2>
          <div className="space-y-4">
            {similarOffers.slice(0, 3).map((o: import('../types').JobOffer) => (
              <JobOfferCard key={o.id} offer={o} />
            ))}
          </div>
        </div>
      )}
      <ApplicationModal
        isOpen={showApply}
        onClose={() => setShowApply(false)}
        onSubmit={(data) => apply.mutate({ offerId: offer.id, data }, { onSuccess: () => setShowApply(false) })}
        loading={apply.isPending}
        offerTitle={offer.title}
      />
    </div>
  )
}

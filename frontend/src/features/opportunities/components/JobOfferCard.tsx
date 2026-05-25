import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { MapPin, Briefcase, Clock, Eye, Users, Calendar, GraduationCap, UsersRound } from 'lucide-react'
import { Badge } from '@/components/shared/Badge'
import { TimeAgo } from '@/components/shared/TimeAgo'
import { JobOffer } from '../types'

interface JobOfferCardProps {
  offer: JobOffer
}

const REMOTE_LABELS: Record<string, string> = { full: 'Full remote', hybrid: 'Hybride', onsite: 'Présentiel' }

export function JobOfferCard({ offer }: JobOfferCardProps) {
  return (
    <Link
      to={`/opportunities/${offer.id}`}
      className="block bg-secondary-dark rounded-xl p-4 border border-[rgba(255,255,255,0.08)] hover:border-accent-red/30 transition-colors"
    >
      <div className="flex items-start gap-3">
        {offer.logo && (
          <img src={offer.logo} alt={offer.organization} className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-primary-dark" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display font-bold text-text-primary truncate">{offer.title}</h3>
              <p className="text-sm text-text-secondary truncate">{offer.organization}</p>
            </div>
            <Badge variant={offer.offer_type === 'cdi' || offer.offer_type === 'cdd' ? 'primary' : 'secondary'} size="sm" className="flex-shrink-0">
              {{ cdi: 'CDI', cdd: 'CDD', stage: 'Stage', freelance: 'Freelance', collaboration: 'Collab', grant: 'Bourse', mentoring: 'Mentorat', call: 'Appel' }[offer.offer_type] || offer.offer_type}
            </Badge>
          </div>
        </div>
      </div>
      <p className="text-sm text-text-secondary mt-2 line-clamp-2">{offer.description}</p>
      <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-text-secondary">
        {offer.location && <span className="flex items-center gap-1"><MapPin size={12} />{offer.location}</span>}
        {offer.remote && <Badge variant="secondary" size="sm">{REMOTE_LABELS[offer.remote] || offer.remote}</Badge>}
        {offer.salary && <span className="flex items-center gap-1"><Briefcase size={12} />{offer.salary}</span>}
        {offer.education_level && <span className="flex items-center gap-1"><GraduationCap size={12} />{offer.education_level}</span>}
        {offer.positions_count > 1 && <span className="flex items-center gap-1"><UsersRound size={12} />{offer.positions_count} postes</span>}
        {offer.deadline && (
          <span className={clsx('flex items-center gap-1', new Date(offer.deadline) < new Date() ? 'text-accent-red' : '')}>
            <Calendar size={12} />Limite: {new Date(offer.deadline).toLocaleDateString('fr-FR')}
          </span>
        )}
        <span className="flex items-center gap-1"><Clock size={12} /><TimeAgo date={offer.created_at} /></span>
        <span className="flex items-center gap-1"><Eye size={12} />{offer.views_count}</span>
        <span className="flex items-center gap-1"><Users size={12} />{offer.applications_count} candidat{offer.applications_count > 1 ? 's' : ''}</span>
      </div>
      {offer.skills_required && offer.skills_required.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {offer.skills_required.slice(0, 5).map((skill) => (
            <span key={skill} className="px-2 py-0.5 bg-primary-dark text-text-secondary rounded text-xs">{skill}</span>
          ))}
          {offer.skills_required.length > 5 && (
            <span className="px-2 py-0.5 text-text-secondary rounded text-xs">+{offer.skills_required.length - 5}</span>
          )}
        </div>
      )}
    </Link>
  )
}

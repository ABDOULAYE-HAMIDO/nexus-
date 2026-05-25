export type OfferType = 'cdi' | 'cdd' | 'stage' | 'freelance' | 'collaboration' | 'grant' | 'mentoring' | 'call'

export type ApplicationStatus = 'sent' | 'viewed' | 'reviewing' | 'shortlisted' | 'rejected' | 'accepted'

export type RemoteType = 'full' | 'hybrid' | 'onsite'

export interface JobOffer {
  id: number
  author: number
  author_username: string
  offer_type: OfferType
  title: string
  organization: string
  logo: string | null
  description: string
  skills_required: string[]
  education_level: string
  location: string
  remote: RemoteType
  salary: string
  deadline: string
  apply_url: string
  positions_count: number
  is_active: boolean
  views_count: number
  applications_count: number
  is_saved?: boolean
  created_at: string
  updated_at: string
}

export interface Application {
  id: number
  offer: number
  offer_title: string
  applicant: number
  applicant_username: string
  cover_letter: string
  cv_url: string | null
  portfolio_url: string | null
  status: ApplicationStatus
  created_at: string
}

export interface JobAlert {
  id: number
  keywords: string[]
  offer_types: OfferType[]
  location: string
  remote_only: boolean
  is_active: boolean
  created_at: string
}

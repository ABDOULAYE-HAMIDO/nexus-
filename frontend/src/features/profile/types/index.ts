export interface Education {
  school: string
  degree: string
  field: string
  start_year: number
  end_year?: number
}

export interface Experience {
  title: string
  company: string
  start_date: string
  end_date?: string
  is_current?: boolean
  description?: string
}

export interface PublicUser {
  id: number
  username: string
  display_name: string
  headline: string
  avatar_url: string | null
  is_premium: boolean
  is_organization: boolean
  is_staff?: boolean
  followers_count: number
  is_followed_by_me: boolean
  date_joined: string
}

export interface Profile {
  user: PublicUser
  first_name: string
  last_name: string
  display_name: string
  headline: string
  bio_short: string
  bio_long: string
  location: string
  website: string
  avatar: string | null
  banner: string | null
  birth_date: string | null
  gender: string
  pronouns: string
  language: string
  expertise_domains: string[]
  skills: string[]
  languages_spoken: string[]
  education_level: string
  linkedin_url: string
  twitter_url: string
  github_url: string
  youtube_url: string
  researchgate_url: string
  custom_link_1_label: string
  custom_link_1_url: string
  custom_link_2_label: string
  custom_link_2_url: string
  followers_count: number
  following_count: number
  posts_count: number
  date_joined: string
  institutions: string[]
  publications: Publication[]
  educations: Education[]
  experiences: Experience[]
  profile_visibility: string
  followers_visibility: string
  activity_visibility: string
  allow_messages: string
  show_online_status: boolean
  allow_search_indexing: boolean
  accent_color: string
  name_font: string
  profile_layout: string
  theme: string
  updated_at: string
}

export interface Publication {
  title: string
  link: string
  year: number
  type: string
}

export interface ProfileStatsData {
  total_posts: number
  total_reactions: number
  total_reposts: number
  total_saves: number
  total_views: number
  total_comments_written: number
  total_comments_received: number
  followers_count: number
  following_count: number
  member_since: string
}

export interface EditProfilePayload {
  first_name?: string
  last_name?: string
  display_name?: string
  headline?: string
  bio_short?: string
  bio_long?: string
  location?: string
  website?: string
  avatar?: string
  banner?: string
  birth_date?: string
  gender?: string
  pronouns?: string
  language?: string
  languages_spoken?: string[]
  linkedin_url?: string
  twitter_url?: string
  github_url?: string
  youtube_url?: string
  researchgate_url?: string
  custom_link_1_label?: string
  custom_link_1_url?: string
  custom_link_2_label?: string
  custom_link_2_url?: string
  skills?: string[]
  expertise_domains?: string[]
  education_level?: string
  institutions?: string[]
  publications?: Publication[]
  educations?: Education[]
  experiences?: Experience[]
  profile_visibility?: string
  followers_visibility?: string
  activity_visibility?: string
  allow_messages?: string
  show_online_status?: boolean
  allow_search_indexing?: boolean
  accent_color?: string
  name_font?: string
  profile_layout?: string
  theme?: string
}

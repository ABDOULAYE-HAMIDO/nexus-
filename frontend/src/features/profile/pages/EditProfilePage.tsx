import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { clsx } from 'clsx'
import { InfoTab } from '../components/EditForm/InfoTab'
import { ExpertiseTab } from '../components/EditForm/ExpertiseTab'
import { SocialLinksTab } from '../components/EditForm/SocialLinksTab'
import { PrivacyTab } from '../components/EditForm/PrivacyTab'
import { AppearanceTab } from '../components/EditForm/AppearanceTab'
import { useProfile, useEditProfile } from '../hooks/useProfile'
import { EditProfilePayload } from '../types'

type EditTab = 'info' | 'experience' | 'social' | 'privacy' | 'appearance'

const tabs: { key: EditTab; label: string }[] = [
  { key: 'info', label: 'Infos personnelles' },
  { key: 'experience', label: 'Parcours & expertise' },
  { key: 'social', label: 'Liens sociaux' },
  { key: 'privacy', label: 'Confidentialité' },
  { key: 'appearance', label: 'Apparence' },
]

export default function EditProfilePage() {
  const { username } = useParams<{ username: string }>()
  const [activeTab, setActiveTab] = useState<EditTab>('info')
  const { data: profile, isLoading } = useProfile(username || '')
  const editProfile = useEditProfile()

  const handleSubmit = (data: Record<string, unknown>) => {
    editProfile.mutate(data as EditProfilePayload)
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="h-96 bg-secondary-dark rounded-xl animate-pulse" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-display font-bold text-text-primary mb-6">Modifier le profil</h1>
      <div className="flex gap-1 p-1 bg-primary-dark rounded-lg mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={clsx(
              'px-4 py-2 rounded-md text-sm whitespace-nowrap transition-colors',
              activeTab === tab.key ? 'bg-accent-red text-white' : 'text-text-secondary hover:text-text-primary'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="bg-secondary-dark rounded-xl p-6 border border-[rgba(255,255,255,0.08)]">
        {activeTab === 'info' && (
          <InfoTab
            initial={profile ? {
              first_name: profile.first_name || '',
              last_name: profile.last_name || '',
              username: profile.user.username || '',
              headline: profile.headline || '',
              bio_short: profile.bio_short || '',
              bio_long: profile.bio_long || '',
              birth_date: profile.birth_date || '',
              gender: profile.gender || '',
              pronouns: profile.pronouns || '',
              language: profile.language || 'fr',
              languages_spoken: profile.languages_spoken || [],
            } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => window.history.back()}
          />
        )}
        {activeTab === 'experience' && (
          <ExpertiseTab
            initial={profile ? {
              headline: profile.headline || '',
              bio_short: profile.bio_short || '',
              bio_long: profile.bio_long || '',
              expertise_domains: profile.expertise_domains || [],
              education_level: profile.education_level || '',
              skills: profile.skills || [],
              institutions: profile.institutions || [],
              publications: profile.publications || [],
              educations: profile.educations || [],
              experiences: profile.experiences || [],
            } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => window.history.back()}
          />
        )}
        {activeTab === 'social' && (
          <SocialLinksTab
            initial={profile ? {
              website: profile.website || '',
              linkedin_url: profile.linkedin_url || '',
              twitter_url: profile.twitter_url || '',
              github_url: profile.github_url || '',
              youtube_url: profile.youtube_url || '',
              researchgate_url: profile.researchgate_url || '',
              custom_link_1_label: profile.custom_link_1_label || '',
              custom_link_1_url: profile.custom_link_1_url || '',
              custom_link_2_label: profile.custom_link_2_label || '',
              custom_link_2_url: profile.custom_link_2_url || '',
            } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => window.history.back()}
          />
        )}
        {activeTab === 'privacy' && (
          <PrivacyTab
            initial={profile ? {
              profile_visibility: profile.profile_visibility || 'public',
              followers_visibility: profile.followers_visibility || 'everyone',
              activity_visibility: profile.activity_visibility || 'everyone',
              show_online_status: profile.show_online_status !== false,
              allow_messages: profile.allow_messages || 'followers',
              allow_search_indexing: profile.allow_search_indexing !== false,
            } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => window.history.back()}
          />
        )}
        {activeTab === 'appearance' && (
          <AppearanceTab
            initial={profile ? {
              accent_color: profile.accent_color || '#E94560',
              profile_layout: profile.profile_layout || 'classic',
            } : undefined}
            onSubmit={handleSubmit}
            onCancel={() => window.history.back()}
            isPremium={profile?.user.is_premium || false}
          />
        )}
      </div>
    </div>
  )
}

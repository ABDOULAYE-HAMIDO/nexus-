import { clsx } from 'clsx'

export type ProfileTab = 'posts' | 'media' | 'articles' | 'likes' | 'communities' | 'about'

interface ProfileTabsProps {
  activeTab: ProfileTab
  onTabChange: (tab: ProfileTab) => void
}

const tabs: { key: ProfileTab; label: string }[] = [
  { key: 'posts', label: 'Publications' },
  { key: 'media', label: 'Médias' },
  { key: 'articles', label: 'Articles' },
  { key: 'likes', label: 'J\'aime' },
  { key: 'communities', label: 'Communautés' },
  { key: 'about', label: 'À propos' },
]

export function ProfileTabs({ activeTab, onTabChange }: ProfileTabsProps) {
  return (
    <div className="flex gap-1 border-b border-[rgba(255,255,255,0.08)]">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={clsx(
            'px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-[1px]',
            activeTab === tab.key
              ? 'text-accent-red border-accent-red'
              : 'text-text-secondary border-transparent hover:text-text-primary'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

import { useState, lazy, Suspense } from 'react'
import { clsx } from 'clsx'
import {
  User,
  Shield,
  Bell,
  Palette,
  Crown,
  Accessibility,
} from 'lucide-react'

const AccountSection = lazy(() => import('../components/AccountSection'))
const PrivacySection = lazy(() => import('../components/PrivacySection'))
const NotificationsSection = lazy(() => import('../components/NotificationsSection'))
const AppearanceSection = lazy(() => import('../components/AppearanceSection'))
const SubscriptionSection = lazy(() => import('../components/SubscriptionSection'))
const AccessibilitySection = lazy(() => import('../components/AccessibilitySection'))

interface Tab {
  id: string
  label: string
  icon: React.ReactNode
}

const tabs: Tab[] = [
  { id: 'account', label: 'Compte', icon: <User size={16} /> },
  { id: 'privacy', label: 'Confidentialité', icon: <Shield size={16} /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
  { id: 'appearance', label: 'Apparence', icon: <Palette size={16} /> },
  { id: 'subscription', label: 'Abonnement', icon: <Crown size={16} /> },
  { id: 'accessibility', label: 'Accessibilité', icon: <Accessibility size={16} /> },
]

function LoadingFallback() {
  return (
    <div className="flex justify-center py-12">
      <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('account')

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-display font-bold text-text-primary mb-6">Paramètres</h1>

      <div className="flex overflow-x-auto gap-1 mb-8 pb-1 border-b border-[rgba(255,255,255,0.08)]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap rounded-t-lg transition-colors',
              activeTab === tab.id
                ? 'text-accent-red border-b-2 border-accent-red'
                : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.03)]'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <Suspense fallback={<LoadingFallback />}>
        {activeTab === 'account' && <AccountSection />}
        {activeTab === 'privacy' && <PrivacySection />}
        {activeTab === 'notifications' && <NotificationsSection />}
        {activeTab === 'appearance' && <AppearanceSection />}
        {activeTab === 'subscription' && <SubscriptionSection />}
        {activeTab === 'accessibility' && <AccessibilitySection />}
      </Suspense>
    </div>
  )
}

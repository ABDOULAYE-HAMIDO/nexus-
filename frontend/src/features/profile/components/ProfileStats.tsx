import type { ProfileStatsData } from '../types'

interface ProfileStatsProps {
  stats: ProfileStatsData | null
  isLoading?: boolean
  compact?: boolean
}

export function ProfileStats({ stats, isLoading = false, compact = false }: ProfileStatsProps) {
  if (isLoading) {
    return <div className="flex gap-8 px-6 py-4 border-y border-[rgba(255,255,255,0.08)]">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-12 w-20 bg-secondary-dark rounded animate-pulse" />
      ))}
    </div>
  }

  const mainStats = [
    { label: 'Publications', value: stats?.total_posts ?? 0 },
    { label: 'Abonnés', value: stats?.followers_count ?? 0 },
    { label: 'Abonnements', value: stats?.following_count ?? 0 },
  ]

  if (compact) {
    return (
      <div className="flex gap-8 px-6 py-4 border-y border-[rgba(255,255,255,0.08)]">
        {mainStats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-xl font-bold text-text-primary">{stat.value}</p>
            <p className="text-sm text-text-secondary">{stat.label}</p>
          </div>
        ))}
      </div>
    )
  }

  const extendedStats = [
    { label: 'Réactions reçues', value: stats?.total_reactions ?? 0 },
    { label: 'Reparts', value: stats?.total_reposts ?? 0 },
    { label: 'Sauvegardes', value: stats?.total_saves ?? 0 },
    { label: 'Vues', value: stats?.total_views ?? 0 },
    { label: 'Commentaires écrits', value: stats?.total_comments_written ?? 0 },
    { label: 'Commentaires reçus', value: stats?.total_comments_received ?? 0 },
  ]

  return (
    <div className="border-y border-[rgba(255,255,255,0.08)]">
      <div className="flex gap-8 px-6 py-4">
        {mainStats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-xl font-bold text-text-primary">{stat.value}</p>
            <p className="text-sm text-text-secondary">{stat.label}</p>
          </div>
        ))}
      </div>
      <details className="px-6 pb-3 cursor-pointer group">
        <summary className="text-sm text-accent-blue hover:text-accent-blue-hover transition-colors list-none flex items-center gap-1">
          <span className="group-open:rotate-90 transition-transform text-xs">{'>'}</span>
          Statistiques détaillées
        </summary>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
          {extendedStats.map((stat) => (
            <div key={stat.label} className="bg-secondary-dark rounded-lg p-3">
              <p className="text-lg font-bold text-text-primary">{stat.value}</p>
              <p className="text-xs text-text-secondary">{stat.label}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}

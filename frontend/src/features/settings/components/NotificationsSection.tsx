import { useState } from 'react'
import { Bell, Clock, Users as UsersIcon } from 'lucide-react'

type Channel = 'in_app' | 'email' | 'push'
type Frequency = 'daily' | 'weekly' | 'never'
type NotificationType = 'reactions' | 'comments' | 'replies' | 'mentions' | 'follows' | 'messages' | 'community' | 'live'

interface NotificationRow {
  type: NotificationType
  label: string
  channels: Record<Channel, boolean>
}

interface CommunityNotif {
  id: number
  name: string
  level: 'all' | 'mentions' | 'none'
}

const allTypes: { key: NotificationType; label: string }[] = [
  { key: 'reactions', label: 'Réactions' },
  { key: 'comments', label: 'Commentaires' },
  { key: 'replies', label: 'Réponses' },
  { key: 'mentions', label: 'Mentions' },
  { key: 'follows', label: 'Abonnements' },
  { key: 'messages', label: 'Messages' },
  { key: 'community', label: 'Communauté' },
  { key: 'live', label: 'Live' },
]

const channelLabels: Record<Channel, string> = {
  in_app: 'In-app',
  email: 'Email',
  push: 'Push',
}

const mockCommunityNotifs: CommunityNotif[] = [
  { id: 1, name: 'Développeurs Web', level: 'all' },
  { id: 2, name: 'Designers UI/UX', level: 'mentions' },
  { id: 3, name: 'Marketing Digital', level: 'none' },
]

export default function NotificationsSection() {
  const [rows, setRows] = useState<NotificationRow[]>(
    allTypes.map((t) => ({
      type: t.key,
      label: t.label,
      channels: { in_app: true, email: false, push: false },
    }))
  )
  const [summaryFreq, setSummaryFreq] = useState<Frequency>('weekly')
  const [dndEnabled, setDndEnabled] = useState(false)
  const [dndStart, setDndStart] = useState('22:00')
  const [dndEnd, setDndEnd] = useState('08:00')
  const [communityNotifs] = useState<CommunityNotif[]>(mockCommunityNotifs)

  const toggleChannel = (type: NotificationType, channel: Channel) => {
    setRows((prev) =>
      prev.map((row) =>
        row.type === type
          ? { ...row, channels: { ...row.channels, [channel]: !row.channels[channel] } }
          : row
      )
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-display font-bold text-text-primary mb-1">Notifications</h2>
        <p className="text-sm text-text-secondary">Personnalisez les notifications que vous recevez</p>
      </div>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Bell size={18} className="text-accent-red" />
          Types de notifications
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.08)]">
                <th className="text-left py-2 px-3 text-text-secondary font-body font-medium">Type</th>
                {(Object.keys(channelLabels) as Channel[]).map((ch) => (
                  <th key={ch} className="text-center py-2 px-3 text-text-secondary font-body font-medium">
                    {channelLabels[ch]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.type} className="border-b border-[rgba(255,255,255,0.05)]">
                  <td className="py-3 px-3 text-text-primary">{row.label}</td>
                  {(Object.keys(channelLabels) as Channel[]).map((ch) => (
                    <td key={ch} className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={row.channels[ch]}
                        onChange={() => toggleChannel(row.type, ch)}
                        className="w-4 h-4 rounded border-[rgba(255,255,255,0.15)] bg-primary-dark accent-accent-red cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Clock size={18} className="text-accent-red" />
          Résumé par email
        </h3>
        <div className="flex items-center justify-between py-2">
          <span className="text-text-primary text-sm">Fréquence du résumé</span>
          <select
            value={summaryFreq}
            onChange={(e) => setSummaryFreq(e.target.value as Frequency)}
            className="bg-primary-dark text-text-primary border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-accent-red transition-colors cursor-pointer"
          >
            <option value="daily">Quotidien</option>
            <option value="weekly">Hebdomadaire</option>
            <option value="never">Jamais</option>
          </select>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Bell size={18} className="text-accent-red" />
          Mode Ne pas déranger
        </h3>
        <div className="flex items-center justify-between py-2">
          <span className="text-text-primary text-sm">Activer le mode Ne pas déranger</span>
          <button
            type="button"
            role="switch"
            aria-checked={dndEnabled}
            onClick={() => setDndEnabled(!dndEnabled)}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              dndEnabled ? 'bg-accent-red' : 'bg-[rgba(255,255,255,0.15)]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                dndEnabled ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>
        {dndEnabled && (
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-2">
              <label className="text-text-secondary text-sm">De</label>
              <input
                type="time"
                value={dndStart}
                onChange={(e) => setDndStart(e.target.value)}
                className="bg-primary-dark text-text-primary border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-accent-red"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-text-secondary text-sm">À</label>
              <input
                type="time"
                value={dndEnd}
                onChange={(e) => setDndEnd(e.target.value)}
                className="bg-primary-dark text-text-primary border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-accent-red"
              />
            </div>
          </div>
        )}
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <UsersIcon size={18} className="text-accent-red" />
          Notifications par communauté
        </h3>
        <div className="space-y-2">
          {communityNotifs.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-2 px-3 bg-primary-dark rounded-lg">
              <span className="text-text-primary text-sm">{c.name}</span>
              <select
                value={c.level}
                onChange={() => {}}
                className="bg-secondary-dark text-text-primary border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-accent-red cursor-pointer"
              >
                <option value="all">Toutes</option>
                <option value="mentions">Mentions uniquement</option>
                <option value="none">Aucune</option>
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

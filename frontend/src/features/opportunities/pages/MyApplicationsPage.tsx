import { useApplications, useJobAlerts, useCreateAlert, useDeleteAlert } from '../hooks/useOpportunities'
import { AlertManager } from '../components/AlertManager'
import { Badge } from '@/components/shared/Badge'
import { Application, JobAlert } from '../types'

const statusColors: Record<string, 'default' | 'success' | 'warning' | 'error'> = {
  sent: 'default',
  viewed: 'default',
  reviewing: 'warning',
  shortlisted: 'warning',
  rejected: 'error',
  accepted: 'success',
}

const statusLabels: Record<string, string> = {
  sent: 'Envoyée',
  viewed: 'Vue',
  reviewing: 'En cours',
  shortlisted: 'Retenue',
  rejected: 'Refusée',
  accepted: 'Acceptée',
}

export default function MyApplicationsPage() {
  const { data: applicationsRaw, isLoading } = useApplications()
  const { data: alertsRaw } = useJobAlerts()
  const createAlert = useCreateAlert()
  const deleteAlert = useDeleteAlert()
  const applications: Application[] = applicationsRaw ?? []
  const alerts: JobAlert[] = alertsRaw ?? []

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-display font-bold text-text-primary mb-6">Mes candidatures</h1>
      <div className="mb-6">
        <AlertManager
          alerts={alerts}
          onCreate={(data) => createAlert.mutate(data)}
          onDelete={(id) => deleteAlert.mutate(id)}
        />
      </div>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-12 text-text-secondary">Aucune candidature</div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div key={app.id} className="bg-secondary-dark rounded-xl p-4 border border-[rgba(255,255,255,0.08)]">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-text-primary">{app.offer_title}</h3>
                <Badge variant={statusColors[app.status] || 'default'} size="sm">
                  {statusLabels[app.status] || app.status}
                </Badge>
              </div>
              {app.cover_letter && (
                <p className="text-sm text-text-secondary mt-2 line-clamp-2">{app.cover_letter}</p>
              )}
              <p className="text-xs text-text-secondary mt-2">
                Postulé le {new Date(app.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

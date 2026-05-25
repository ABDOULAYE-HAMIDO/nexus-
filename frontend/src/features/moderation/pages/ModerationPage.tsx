import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { moderationService } from '../services/moderationService'
import { Shield, CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoading } from '@/components/ui/PageLoading'
import { ErrorState } from '@/components/ui/ErrorState'

const REASON_LABELS: Record<string, string> = {
  spam: 'Spam',
  harassment: 'Harcèlement',
  hate_speech: 'Discours haineux',
  violence: 'Violence',
  misinformation: 'Désinformation',
  copyright: 'Violation droits auteur',
  impersonation: 'Usurpation identité',
  inappropriate: 'Contenu inapproprié',
  other: 'Autre',
}

type ReportFilterStatus = 'pending' | 'reviewed' | 'dismissed' | 'action_taken'
type ReviewActionStatus = 'reviewed' | 'dismissed' | 'action_taken'

const STATUS_BADGES: Record<ReportFilterStatus, { class: string; label: string }> = {
  pending: { class: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30', label: 'En attente' },
  reviewed: { class: 'bg-blue-500/10 text-blue-400 border-blue-500/30', label: 'Examiné' },
  dismissed: { class: 'bg-gray-500/10 text-gray-400 border-gray-500/30', label: 'Rejeté' },
  action_taken: { class: 'bg-green-500/10 text-green-400 border-green-500/30', label: 'Action prise' },
}

const CONTENT_TYPE_LABELS: Record<string, string> = {
  post: 'Publication',
  comment: 'Commentaire',
  user: 'Profil',
  community: 'Communauté',
}

export default function ModerationPage() {
  const [statusFilter, setStatusFilter] = useState<ReportFilterStatus>('pending')
  const queryClient = useQueryClient()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['moderationReports', statusFilter],
    queryFn: () => moderationService.getReports(statusFilter),
  })

  const reviewMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: { status: ReviewActionStatus; review_note?: string } }) =>
      moderationService.reviewReport(id, payload as import('../types').ReviewReportPayload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderationReports'] })
    },
  })

  if (isLoading) return <PageLoading />
  if (isError) return <ErrorState message="Erreur lors du chargement des signalements" onRetry={refetch} />

  const reports = data?.results ?? []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 px-6 pt-6">
        <Shield className="text-accent-blue" size={28} />
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Modération</h1>
          <p className="text-sm text-text-secondary">Gestion des signalements</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-2 px-6 flex-wrap">
        {(Object.keys(STATUS_BADGES) as ReportFilterStatus[]).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
              statusFilter === s
                ? 'bg-accent-blue text-white border-accent-blue'
                : 'border-[rgba(255,255,255,0.12)] text-text-secondary hover:border-[rgba(255,255,255,0.25)]'
            }`}
          >
            {STATUS_BADGES[s]?.label ?? s}
          </button>
        ))}
      </div>

      {/* Liste */}
      {reports.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="Aucun signalement"
          description={statusFilter === 'pending' ? 'Tout est calme, aucun signalement en attente.' : `Aucun signalement avec le statut "${STATUS_BADGES[statusFilter]?.label}".`}
        />
      ) : (
        <div className="space-y-3 px-6 pb-6">
          {reports.map((report) => (
            <div key={report.id} className="bg-secondary-dark rounded-xl p-4 border border-[rgba(255,255,255,0.06)] space-y-3">
              {/* En-tête */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${STATUS_BADGES[report.status]?.class ?? ''}`}>
                      {STATUS_BADGES[report.status]?.label ?? report.status}
                    </span>
                    <span className="text-xs text-text-tertiary bg-secondary-dark2 px-2 py-0.5 rounded">
                      {CONTENT_TYPE_LABELS[report.content_type] ?? report.content_type} #{report.content_id}
                    </span>
                    <span className="text-xs text-accent-orange font-medium">
                      {REASON_LABELS[report.reason] ?? report.reason}
                    </span>
                  </div>
                  <p className="text-sm text-text-secondary">
                    Signalé par <span className="font-medium text-text-primary">{report.reporter_username}</span>
                    {' · '}{new Date(report.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {/* Description */}
              {report.description && (
                <p className="text-sm text-text-primary bg-secondary-dark2 rounded-lg p-3">{report.description}</p>
              )}

              {/* Actions modérateur (pending uniquement) */}
              {report.status === 'pending' && (
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => reviewMutation.mutate({ id: report.id, payload: { status: 'action_taken' } })}
                    disabled={reviewMutation.isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                  >
                    {reviewMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                    Action prise
                  </button>
                  <button
                    onClick={() => reviewMutation.mutate({ id: report.id, payload: { status: 'dismissed' } })}
                    disabled={reviewMutation.isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-gray-500/10 text-gray-400 border border-gray-500/30 hover:bg-gray-500/20 transition-colors disabled:opacity-50"
                  >
                    <XCircle size={14} />
                    Rejeter
                  </button>
                  <button
                    onClick={() => {
                      const note = prompt('Note de modération (optionnelle) :')
                      reviewMutation.mutate({ id: report.id, payload: { status: 'reviewed', review_note: note ?? '' } })
                    }}
                    disabled={reviewMutation.isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20 transition-colors disabled:opacity-50"
                  >
                    <AlertTriangle size={14} />
                    Examiner
                  </button>
                </div>
              )}

              {/* Note de review */}
              {report.review_note && (
                <div className="text-xs text-text-tertiary bg-secondary-dark2 rounded-lg px-3 py-2">
                  Note : {report.review_note}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

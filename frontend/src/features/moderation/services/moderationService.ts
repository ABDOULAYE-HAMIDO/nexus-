import apiClient from '@/services/apiClient'
import type { Report, ReviewReportPayload } from '../types'
import type { PaginatedResponse } from '@/types/api.types'

export const moderationService = {
  getReports: async (status?: string) => {
    const params = status ? { status } : {}
    const { data } = await apiClient.get<PaginatedResponse<Report>>('/moderation/reports/', { params })
    return data
  },

  reviewReport: async (id: number, payload: ReviewReportPayload) => {
    const { data } = await apiClient.patch<Report>(`/moderation/reports/${id}/review/`, payload)
    return data
  },
}

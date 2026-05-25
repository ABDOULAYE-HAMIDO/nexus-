export interface Report {
  id: number
  reporter: number
  reporter_username: string
  content_type: 'post' | 'comment' | 'user' | 'community'
  content_id: number
  reason: string
  description: string
  status: 'pending' | 'reviewed' | 'dismissed' | 'action_taken'
  reviewed_by: number | null
  review_note: string
  created_at: string
  updated_at: string
}

export interface CreateReportPayload {
  content_type: Report['content_type']
  content_id: number
  reason: string
  description?: string
}

export interface ReviewReportPayload {
  status: 'reviewed' | 'dismissed' | 'action_taken'
  review_note?: string
}

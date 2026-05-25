export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface ApiError {
  status_code: number
  error: string
  detail: string | Record<string, string[]>
}

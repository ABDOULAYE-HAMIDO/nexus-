export interface RecommendationResult<T> {
  results: T[]
}

export interface RecommendedUser {
  id: number
  username: string
  display_name: string
  avatar_url: string | null
}

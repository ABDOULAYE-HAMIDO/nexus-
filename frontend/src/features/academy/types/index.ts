export interface Category {
  id: number
  name: string
  slug: string
  icon: string
  description: string
  color: string
  order: number
}

export interface Course {
  id: number
  title: string
  slug: string
  description_short: string
  content_type: 'article' | 'video' | 'guide' | 'certification'
  thumbnail: string | null
  duration_minutes: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  author_name: string
  category_name: string
  enrollment_count: number
  rating_avg: number
  tags: string[]
  is_published: boolean
  created_at: string
}

export interface CourseDetail extends Course {
  description_long: string
  video_url: string
  category: Category
}

export interface Enrollment {
  id: number
  course: number
  progress_pct: number
  completed: boolean
  certificate_url: string
  enrolled_at: string
  completed_at: string | null
}

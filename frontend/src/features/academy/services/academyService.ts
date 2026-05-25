import apiClient from '@/services/apiClient'
import type { Category, Course, CourseDetail, Enrollment } from '../types'

export async function getCategories(): Promise<Category[]> {
  const { data } = await apiClient.get('/academy/categories/')
  return data.results ?? data
}

export async function getCourses(params?: {
  category?: string
  type?: string
  difficulty?: string
}): Promise<Course[]> {
  const { data } = await apiClient.get('/academy/courses/', { params })
  return data.results ?? data
}

export async function getCourseDetail(slug: string): Promise<CourseDetail> {
  const { data } = await apiClient.get(`/academy/courses/${slug}/`)
  return data
}

export async function enrollCourse(slug: string): Promise<Enrollment> {
  const { data } = await apiClient.post(`/academy/courses/${slug}/enroll/`)
  return data
}

export async function getMyEnrollments(): Promise<Enrollment[]> {
  const { data } = await apiClient.get('/academy/my-enrollments/')
  return data.results ?? data
}

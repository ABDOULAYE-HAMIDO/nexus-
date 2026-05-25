import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, BookOpen, Video, FileText, Award, Clock, Users, Star, ChevronRight, Loader2 } from 'lucide-react'
import { getCategories, getCourses, getMyEnrollments } from '../services/academyService'
import { ErrorState } from '@/components/ui/ErrorState'
import type { Category, Course, Enrollment } from '../types'

const iconMap: Record<string, React.ElementType> = {
  BookOpen, Video, FileText, Award, GraduationCap,
}

const difficultyLabels: Record<string, string> = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
}

const difficultyColors: Record<string, string> = {
  beginner: 'text-green-400 bg-green-400/10',
  intermediate: 'text-gold bg-gold/10',
  advanced: 'text-accent-red bg-accent-red/10',
}

export default function AcademyPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setError(null)
    Promise.all([
      getCategories(),
      getCourses(),
      getMyEnrollments().catch(() => []),
    ]).then(([cats, cours, enrolls]) => {
      setCategories(cats)
      setCourses(cours)
      setEnrollments(enrolls)
    }).catch(() => {
      setError('Impossible de charger l\'académie. Veuillez réessayer.')
    }).finally(() => setLoading(false))
  }, [])

  const filteredCourses = activeCategory
    ? courses.filter((c) => c.category_name === categories.find((cat) => cat.slug === activeCategory)?.name)
    : courses

  const enrolledCourseIds = new Set(enrollments.map((e) => e.course))

  if (error) {
    return (
      <ErrorState
        title="Erreur de chargement"
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-accent-red" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent-red/10 flex items-center justify-center">
          <GraduationCap size={24} className="text-accent-red" />
        </div>
        <div>
          <h1 className="text-xl font-display font-bold text-text-primary">Académie</h1>
          <p className="text-sm text-text-secondary">Apprenez, progressez, maîtrisez</p>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => setActiveCategory('')}
            className={`p-3 rounded-lg border text-left transition-colors ${
              !activeCategory
                ? 'border-accent-red bg-accent-red/5'
                : 'border-[rgba(255,255,255,0.08)] bg-secondary-dark hover:border-accent-red/30'
            }`}
          >
            <p className="text-xs font-medium text-text-primary">Tout</p>
            <p className="text-xs text-text-secondary">{courses.length} cours</p>
          </button>
          {categories.map((cat) => {
            const Icon = cat.icon && iconMap[cat.icon] ? iconMap[cat.icon] : BookOpen
            return (
              <button
                key={cat.slug}
                onClick={() => setActiveCategory(cat.slug)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  activeCategory === cat.slug
                    ? 'border-accent-red bg-accent-red/5'
                    : 'border-[rgba(255,255,255,0.08)] bg-secondary-dark hover:border-accent-red/30'
                }`}
              >
                <Icon size={18} className={cat.color || 'text-text-secondary'} />
                <p className="text-xs font-medium text-text-primary mt-1">{cat.name}</p>
                <p className="text-xs text-text-secondary">{cat.description}</p>
              </button>
            )
          })}
        </div>
      )}

      {filteredCourses.length > 0 && (
        <section>
          <h2 className="text-base font-display font-bold text-text-primary mb-4">
            {activeCategory
              ? `Cours • ${categories.find((c) => c.slug === activeCategory)?.name}`
              : 'Cours disponibles'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map((course) => {
              const enrolled = enrolledCourseIds.has(course.id)
              return (
                <Link
                  key={course.id}
                  to={`/academy/${course.slug}`}
                  className="group bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg overflow-hidden hover:border-accent-red/30 transition-colors"
                >
                  <div className="h-32 bg-gradient-to-br from-accent-blue to-primary-dark flex items-center justify-center">
                    <BookOpen size={32} className="text-text-secondary/30" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${difficultyColors[course.difficulty] || difficultyColors.beginner}`}>
                        {difficultyLabels[course.difficulty] || course.difficulty}
                      </span>
                      {enrolled && (
                        <span className="text-xs px-2 py-0.5 rounded-full text-green-400 bg-green-400/10">
                          Inscrit
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-text-primary group-hover:text-accent-red transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-text-secondary mt-1 line-clamp-2">
                      {course.description_short}
                    </p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-text-secondary">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {course.duration_minutes} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={12} />
                        {course.enrollment_count}
                      </span>
                      {course.rating_avg > 0 && (
                        <span className="flex items-center gap-1">
                          <Star size={12} className="text-gold" />
                          {course.rating_avg.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {!loading && courses.length === 0 && (
        <div className="bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-8 text-center">
          <GraduationCap size={40} className="mx-auto text-text-secondary mb-3" />
          <h2 className="text-lg font-display font-bold text-text-primary mb-2">Bibliothèque en construction</h2>
          <p className="text-sm text-text-secondary max-w-md mx-auto">
            Les cours et ressources pédagogiques seront bientôt disponibles. Revenez prochainement.
          </p>
        </div>
      )}

      {enrollments.length > 0 && (
        <section>
          <h2 className="text-base font-display font-bold text-text-primary mb-4">Mes formations</h2>
          <div className="space-y-3">
            {enrollments.map((enrollment) => {
              const course = courses.find((c) => c.id === enrollment.course)
              if (!course) return null
              return (
                <Link
                  key={enrollment.id}
                  to={`/academy/${course.slug}`}
                  className="flex items-center gap-4 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-4 hover:border-accent-red/30 transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg bg-accent-red/10 flex items-center justify-center shrink-0">
                    <BookOpen size={20} className="text-accent-red" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{course.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-primary-dark rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-red rounded-full transition-all"
                          style={{ width: `${enrollment.progress_pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-text-secondary">{enrollment.progress_pct}%</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-text-secondary shrink-0" />
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, Clock, Users, Star, Award, CheckCircle, Loader2, Play, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ErrorState } from '@/components/ui/ErrorState'
import { getCourseDetail, enrollCourse, getMyEnrollments } from '../services/academyService'
import type { CourseDetail, Enrollment } from '../types'

const difficultyLabels: Record<string, string> = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
}

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [enrolling, setEnrolling] = useState(false)
  const [enrollError, setEnrollError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    setError(null)
    Promise.all([
      getCourseDetail(slug),
      getMyEnrollments().catch(() => [] as Enrollment[]),
    ]).then(([crs, enrolls]) => {
      setCourse(crs)
      const found = enrolls.find((e) => e.course === crs.id)
      if (found) setEnrollment(found)
    }).catch(() => {
      setError('Impossible de charger le cours. Veuillez réessayer.')
    }).finally(() => setLoading(false))
  }, [slug])

  const handleEnroll = async () => {
    if (!slug) return
    setEnrolling(true)
    setEnrollError(null)
    try {
      const enroll = await enrollCourse(slug)
      setEnrollment(enroll)
    } catch {
      setEnrollError('Inscription impossible. Êtes-vous déjà inscrit ?')
    } finally {
      setEnrolling(false)
    }
  }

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

  if (!course) {
    return (
      <div className="text-center py-20">
        <p className="text-text-secondary">Cours introuvable.</p>
        <Link to="/academy" className="text-accent-red hover:underline mt-2 inline-block">
          Retour à l académie
        </Link>
      </div>
    )
  }

  const isEnrolled = !!enrollment

  return (
    <div className="max-w-4xl">
      <Link to="/academy" className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors">
        <ArrowLeft size={16} />
        Retour à l académie
      </Link>

      <div className="bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-accent-blue to-primary-dark flex items-center justify-center">
          {course.content_type === 'video' ? (
            <div className="w-16 h-16 rounded-full bg-accent-red flex items-center justify-center cursor-pointer hover:bg-[#d63a52] transition-colors">
              <Play size={28} className="text-white ml-1" />
            </div>
          ) : (
            <BookOpen size={48} className="text-text-secondary/30" />
          )}
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs px-2 py-0.5 rounded-full bg-accent-blue/10 text-accent-blue">
              {course.category?.name || course.category_name}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-accent-red/10 text-accent-red">
              {difficultyLabels[course.difficulty] || course.difficulty}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-400/10 text-green-400">
              {course.content_type === 'article' ? 'Article' :
               course.content_type === 'video' ? 'Cours vidéo' :
               course.content_type === 'guide' ? 'Guide' : 'Certification'}
            </span>
          </div>

          <h1 className="text-2xl font-display font-bold text-text-primary mb-2">{course.title}</h1>
          <p className="text-text-secondary mb-4">{course.description_short}</p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary mb-6">
            <span className="flex items-center gap-1.5">
              <Clock size={16} />
              {course.duration_minutes} minutes
            </span>
            <span className="flex items-center gap-1.5">
              <Users size={16} />
              {course.enrollment_count} inscrits
            </span>
            {course.rating_avg > 0 && (
              <span className="flex items-center gap-1.5">
                <Star size={16} className="text-gold" />
                {course.rating_avg.toFixed(1)}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Award size={16} />
              {course.author_name}
            </span>
          </div>

          {isEnrolled ? (
            <div className="bg-green-400/5 border border-green-400/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={18} className="text-green-400" />
                <span className="text-sm font-medium text-green-400">Inscrit</span>
              </div>
              {enrollment && (
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-primary-dark rounded-full overflow-hidden">
                      <div className="h-full bg-accent-red rounded-full transition-all" style={{ width: `${enrollment.progress_pct}%` }} />
                    </div>
                    <span className="text-xs text-text-secondary">{enrollment.progress_pct}%</span>
                  </div>
                  {enrollment.certificate_url && (
                    <a href={enrollment.certificate_url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent-red hover:underline mt-2 inline-block">
                      Voir le certificat
                    </a>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div>
              <Button onClick={handleEnroll} loading={enrolling} icon={<Award size={18} />}>
                S inscrire à ce cours
              </Button>
              {enrollError && (
                <p className="flex items-center gap-1 text-xs text-red-500 mt-2">
                  <AlertTriangle size={12} />
                  {enrollError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {course.description_long && (
        <div className="mt-6 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-6">
          <h2 className="text-base font-display font-bold text-text-primary mb-3">Description</h2>
          <div className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
            {course.description_long}
          </div>
        </div>
      )}

      {course.tags && course.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {course.tags.map((tag) => (
            <span key={tag} className="text-xs px-2 py-1 rounded-full bg-[rgba(255,255,255,0.05)] text-text-secondary">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

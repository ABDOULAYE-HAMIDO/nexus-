import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', username: '', password: '', passwordConfirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setFieldErrors({})

    const { email, username, password, passwordConfirm } = form
    if (!email || !username || !password || !passwordConfirm) {
      setError('Veuillez remplir tous les champs.')
      return
    }
    if (password !== passwordConfirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (username.length < 3) {
      setFieldErrors({ username: 'Le @username doit contenir au moins 3 caractères.' })
      return
    }

    setLoading(true)
    try {
      await register(email, username, password, passwordConfirm)
      navigate('/', { replace: true })
    } catch (err: unknown) {
      const errorData = err as { response?: { data?: { detail?: string | Record<string, string | string[]> } } }
      const data = errorData?.response?.data
      if (data?.detail && typeof data.detail === 'object' && !Array.isArray(data.detail)) {
        const fieldErrs: Record<string, string> = {}
        for (const [key, msgs] of Object.entries(data.detail)) {
          fieldErrs[key] = Array.isArray(msgs) ? msgs[0] : String(msgs)
        }
        setFieldErrors(fieldErrs)
      } else if (typeof data?.detail === 'string') {
        setError(data.detail)
      } else {
        setError("Erreur lors de l'inscription. Veuillez réessayer.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-dark px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-gold">NEXUS</h1>
          <p className="text-text-secondary mt-2">{t('auth.join')}</p>
        </div>

        <div className="p-8 bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)]">
          <h2 className="text-xl font-display font-bold text-text-primary text-center mb-6">
            {t('auth.createAccount')}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-1">
                {t('auth.email')}
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full px-4 py-2.5 bg-primary-dark border border-[rgba(255,255,255,0.08)] rounded-md text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition"
                placeholder="vous@exemple.com"
                autoComplete="email"
                required
              />
              {fieldErrors.email && <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-text-secondary mb-1">
                {t('auth.username')}
              </label>
              <input
                id="username"
                type="text"
                value={form.username}
                onChange={(e) => updateField('username', e.target.value)}
                className="w-full px-4 py-2.5 bg-primary-dark border border-[rgba(255,255,255,0.08)] rounded-md text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition"
                placeholder="@votre_pseudo"
                autoComplete="username"
                required
              />
              {fieldErrors.username && <p className="mt-1 text-xs text-red-400">{fieldErrors.username}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-1">
                {t('auth.password')}
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  className="w-full px-4 py-2.5 pr-10 bg-primary-dark border border-[rgba(255,255,255,0.08)] rounded-md text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1 text-xs text-red-400">{fieldErrors.password}</p>}
            </div>

            <div>
              <label htmlFor="passwordConfirm" className="block text-sm font-medium text-text-secondary mb-1">
                {t('auth.confirmPassword')}
              </label>
              <input
                id="passwordConfirm"
                type="password"
                value={form.passwordConfirm}
                onChange={(e) => updateField('passwordConfirm', e.target.value)}
                className="w-full px-4 py-2.5 bg-primary-dark border border-[rgba(255,255,255,0.08)] rounded-md text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent transition"
                placeholder="••••••••"
                autoComplete="new-password"
                required
              />
            </div>

            <Button type="submit" fullWidth loading={loading}>
              {t('auth.createAccount')}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-text-secondary">
            {t('auth.alreadyAccount')}{' '}
            <Link to="/login" className="text-accent-red hover:underline font-medium">
              {t('auth.login')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

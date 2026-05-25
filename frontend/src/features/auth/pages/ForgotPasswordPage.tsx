import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !email.includes('@')) {
      setError('Veuillez entrer une adresse email valide.')
      return
    }
    try {
      const { default: apiClient } = await import('@/services/apiClient')
      await apiClient.post('/auth/password-reset/', { email: email.trim() })
      setSubmitted(true)
    } catch {
      setError('Erreur lors de l\'envoi. Veuillez réessayer.')
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4">
        <div className="w-full max-w-md text-center space-y-4">
          <CheckCircle size={48} className="mx-auto text-green-500" />
          <h1 className="text-2xl font-bold text-text-primary">Email envoyé</h1>
          <p className="text-text-secondary">
            Si un compte existe avec cette adresse, vous recevrez un email pour réinitialiser votre mot de passe.
          </p>
          <Link to="/login" className="inline-block text-accent-blue hover:underline text-sm">
            Retour à la connexion
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4">
      <div className="w-full max-w-md space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary">
          <ArrowLeft size={16} /> Retour
        </Link>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-text-primary">Mot de passe oublié</h1>
          <p className="text-text-secondary text-sm">
            Saisissez votre adresse email et nous vous enverrons un lien de réinitialisation.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="email" className="text-sm text-text-secondary">Adresse email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full bg-secondary-dark border border-[rgba(255,255,255,0.12)] rounded-lg pl-10 pr-4 py-2.5 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-blue transition-colors"
              />
            </div>
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full bg-accent-blue text-white rounded-lg py-2.5 font-medium hover:bg-accent-blue-hover transition-colors"
          >
            Envoyer le lien
          </button>
        </form>
      </div>
    </div>
  )
}

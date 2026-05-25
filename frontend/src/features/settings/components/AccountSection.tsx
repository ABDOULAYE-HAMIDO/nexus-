import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/shared/Badge'
import { useAuth } from '@/hooks/useAuth'
import apiClient from '@/services/apiClient'
import { authService } from '@/features/auth/services/authService'
import type { TwoFASetup } from '@/features/auth/types'
import {
  Mail,
  Lock,
  Shield,
  Monitor,
  Download,
  Trash2,
  Github,
  Linkedin,
} from 'lucide-react'

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  google: (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  ),
  github: <Github size={20} />,
  linkedin: <Linkedin size={20} />,
}

const PROVIDER_LABELS: Record<string, string> = {
  google: 'Google',
  github: 'GitHub',
  linkedin: 'LinkedIn',
}

interface EmailForm {
  new_email: string
}

interface PasswordForm {
  current_password: string
  new_password: string
  confirm_password: string
}

interface Session {
  id: number
  device: string
  location: string
  last_active: string
  is_current: boolean
}

export default function AccountSection() {
  const { user } = useAuth()
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')

  // 2FA state
  const [show2FAModal, setShow2FAModal] = useState(false)
  const [twoFAStep, setTwoFAStep] = useState<'status' | 'setup' | 'verify' | 'disable'>('status')
  const [twoFASetup, setTwoFASetup] = useState<TwoFASetup | null>(null)
  const [twoFACode, setTwoFACode] = useState('')
  const [twoFAEnabled, setTwoFAEnabled] = useState(false)

  const { data: twoFAStatus, refetch: refetch2FA } = useQuery({
    queryKey: ['2fa-status'],
    queryFn: () => authService.get2FAStatus(),
  })

  const { data: socialProviders, refetch: refetchProviders } = useQuery({
    queryKey: ['social-providers'],
    queryFn: () => authService.getSocialProviders(),
  })

  const { data: sessions = [], refetch: refetchSessions } = useQuery<Session[]>({
    queryKey: ['device-sessions'],
    queryFn: async () => {
      const { data } = await apiClient.get('/auth/sessions/')
      return data
    },
  })

  const revokeSessionMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      await apiClient.delete(`/auth/sessions/${sessionId}/`)
    },
    onSuccess: () => refetchSessions(),
  })

  useEffect(() => {
    if (twoFAStatus) {
      setTwoFAEnabled(twoFAStatus.enabled)
    }
  }, [twoFAStatus])

  const emailForm = useForm<EmailForm>()
  const passwordForm = useForm<PasswordForm>()

  const changeEmailMutation = useMutation({
    mutationFn: (data: EmailForm) => apiClient.post('/auth/change-email/', data),
  })

  const changePasswordMutation = useMutation({
    mutationFn: (data: PasswordForm) => apiClient.post('/auth/change-password/', data),
  })

  const handleDeleteAccount = () => {
    if (deleteStep === 1) {
      setDeleteStep(2)
      return
    }
    if (deleteConfirmText === 'SUPPRIMER') {
      apiClient.delete('/auth/account/').catch(() => {})
      setShowDeleteModal(false)
      setDeleteStep(1)
      setDeleteConfirmText('')
    }
  }

  const closeDeleteModal = () => {
    setShowDeleteModal(false)
    setDeleteStep(1)
    setDeleteConfirmText('')
  }

  const open2FASetup = async () => {
    setTwoFAStep('setup')
    setTwoFACode('')
    try {
      const setup = await authService.setup2FA()
      setTwoFASetup(setup)
    } catch {
      setTwoFAStep('status')
    }
  }

  const handle2FAVerify = async () => {
    try {
      await authService.verify2FA(twoFACode)
      setTwoFAEnabled(true)
      setShow2FAModal(false)
      setTwoFAStep('status')
      refetch2FA()
    } catch {
      // code invalide — l'input reste affiché
    }
  }

  const handle2FADisable = async () => {
    try {
      await authService.disable2FA(twoFACode)
      setTwoFAEnabled(false)
      setShow2FAModal(false)
      setTwoFAStep('status')
      setTwoFACode('')
      refetch2FA()
    } catch {
      // code invalide
    }
  }

  const handleToggle2FA = async () => {
    setTwoFACode('')
    if (twoFAEnabled) {
      setTwoFAStep('disable')
      setShow2FAModal(true)
      return
    }

    await open2FASetup()
    setShow2FAModal(true)
  }

  const handleLinkProvider = async (provider: string) => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
    window.location.href = `${apiUrl}/auth/social/${provider}/`
  }

  const handleUnlinkProvider = async (provider: string) => {
    try {
      await authService.unlinkSocialProvider(provider)
      refetchProviders()
    } catch {
      // ignore
    }
  }

  const close2FAModal = () => {
    setShow2FAModal(false)
    setTwoFAStep('status')
    setTwoFACode('')
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-display font-bold text-text-primary mb-1">Compte</h2>
        <p className="text-sm text-text-secondary">Gérez les informations de votre compte et votre sécurité</p>
      </div>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Mail size={18} className="text-accent-red" />
          Adresse email
        </h3>
        <form
          onSubmit={emailForm.handleSubmit((data) => changeEmailMutation.mutate(data))}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-body text-text-secondary mb-1">Email actuel</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3 py-2 bg-primary-dark text-text-secondary rounded-lg border border-[rgba(255,255,255,0.08)] cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-body text-text-secondary mb-1">Nouvel email</label>
            <input
              type="email"
              {...emailForm.register('new_email', { required: true })}
              className="w-full px-3 py-2 bg-primary-dark text-text-primary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red transition-colors"
              placeholder="nouveau@email.com"
            />
          </div>
          <Button type="submit" loading={changeEmailMutation.isPending} size="sm">
            Confirmer le changement
          </Button>
        </form>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Lock size={18} className="text-accent-red" />
          Mot de passe
        </h3>
        <form
          onSubmit={passwordForm.handleSubmit((data) => {
            if (data.new_password !== data.confirm_password) return
            changePasswordMutation.mutate(data)
          })}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-body text-text-secondary mb-1">Mot de passe actuel</label>
            <input
              type="password"
              {...passwordForm.register('current_password', { required: true })}
              className="w-full px-3 py-2 bg-primary-dark text-text-primary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-body text-text-secondary mb-1">Nouveau mot de passe</label>
            <input
              type="password"
              {...passwordForm.register('new_password', { required: true, minLength: 8 })}
              className="w-full px-3 py-2 bg-primary-dark text-text-primary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-body text-text-secondary mb-1">Confirmer le mot de passe</label>
            <input
              type="password"
              {...passwordForm.register('confirm_password', { required: true })}
              className="w-full px-3 py-2 bg-primary-dark text-text-primary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red transition-colors"
            />
          </div>
          <Button type="submit" loading={changePasswordMutation.isPending} size="sm">
            Changer le mot de passe
          </Button>
        </form>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Shield size={18} className="text-accent-red" />
          Double authentification (2FA)
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-text-primary text-sm">Activer/désactiver la double authentification</p>
            <p className="text-text-secondary text-xs mt-1">Renforcez la sécurité de votre compte avec une couche de protection supplémentaire</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={twoFAEnabled}
            onClick={handleToggle2FA}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              twoFAEnabled ? 'bg-accent-red' : 'bg-[rgba(255,255,255,0.15)]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                twoFAEnabled ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-accent-red" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" y1="12" x2="3" y2="12" />
          </svg>
          Connexions sociales
        </h3>
        <div className="space-y-3">
          {(socialProviders?.providers ?? []).map((p) => (
            <div key={p.provider} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[rgba(255,255,255,0.06)]">
                  {PROVIDER_ICONS[p.provider]}
                </div>
                <span className="text-text-primary text-sm">{PROVIDER_LABELS[p.provider]}</span>
              </div>
              {p.linked ? (
                <Button variant="ghost" size="sm" onClick={() => handleUnlinkProvider(p.provider)}>
                  Déconnecter
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => handleLinkProvider(p.provider)}>
                  Connecter
                </Button>
              )}
            </div>
          ))}
          {(!socialProviders || socialProviders.providers.length === 0) && (
            <p className="text-text-secondary text-sm">Aucune connexion sociale configurée.</p>
          )}
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Monitor size={18} className="text-accent-red" />
          Sessions actives
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.08)]">
                <th className="text-left py-2 px-3 text-text-secondary font-body font-medium">Appareil</th>
                <th className="text-left py-2 px-3 text-text-secondary font-body font-medium">Localisation</th>
                <th className="text-left py-2 px-3 text-text-secondary font-body font-medium">Dernière activité</th>
                <th className="text-right py-2 px-3 text-text-secondary font-body font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.id} className="border-b border-[rgba(255,255,255,0.05)]">
                  <td className="py-3 px-3 text-text-primary flex items-center gap-2">
                    {session.device}
                    {session.is_current && <Badge size="sm">Actuelle</Badge>}
                  </td>
                  <td className="py-3 px-3 text-text-secondary">{session.location}</td>
                  <td className="py-3 px-3 text-text-secondary">{session.last_active}</td>
                  <td className="py-3 px-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={session.is_current}
                      loading={revokeSessionMutation.isPending}
                      onClick={() => revokeSessionMutation.mutate(session.id)}
                    >
                      Déconnecter
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Download size={18} className="text-accent-red" />
          Mes données
        </h3>
        <p className="text-text-secondary text-sm mb-4">
          Téléchargez une archive de toutes vos données conformément au RGPD.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" size="sm" icon={<Download size={16} />} onClick={() => window.open('/api/v1/auth/export/?format=json', '_blank')}>
            Exporter en JSON
          </Button>
          <Button variant="secondary" size="sm" icon={<Download size={16} />} onClick={() => window.open('/api/v1/auth/export/?format=csv', '_blank')}>
            Exporter en CSV
          </Button>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Trash2 size={18} className="text-red-500" />
          Zone dangereuse
        </h3>
        <p className="text-text-secondary text-sm mb-4">
          La suppression de votre compte est irréversible. Vos données seront définitivement effacées après un délai de grâce de 30 jours.
        </p>
        <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={() => setShowDeleteModal(true)}>
          Supprimer mon compte
        </Button>
      </section>

      {/* 2FA Modal */}
      {show2FAModal && twoFAStep === 'setup' && (
        <Modal isOpen={show2FAModal && twoFAStep === 'setup'} onClose={close2FAModal} size="sm">
          <div className="p-6 text-center">
            <Shield size={32} className="text-accent-red mx-auto mb-4" />
            <h3 className="text-lg font-display font-bold text-text-primary mb-2">Configurer la double authentification</h3>
            <p className="text-sm text-text-secondary mb-4">
              Scannez ce QR code avec Google Authenticator ou une application compatible.
            </p>
            {twoFASetup?.qr_code_svg && (
              <div className="flex justify-center mb-4" dangerouslySetInnerHTML={{ __html: twoFASetup.qr_code_svg }} />
            )}
            <p className="text-xs text-text-secondary mb-4 break-all font-mono">
              Secret : {twoFASetup?.secret ?? '...'}
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={close2FAModal}>Annuler</Button>
              <Button onClick={() => { setTwoFAStep('verify'); setTwoFACode('') }}>
                J'ai scanné le code
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {show2FAModal && twoFAStep === 'verify' && (
        <Modal isOpen={show2FAModal && twoFAStep === 'verify'} onClose={close2FAModal} size="sm">
          <div className="p-6 text-center">
            <Shield size={32} className="text-accent-red mx-auto mb-4" />
            <h3 className="text-lg font-display font-bold text-text-primary mb-2">Vérifier le code</h3>
            <p className="text-sm text-text-secondary mb-4">
              Entrez le code à 6 chiffres généré par votre application.
            </p>
            <input
              value={twoFACode}
              onChange={(e) => setTwoFACode(e.target.value)}
              className="w-full px-3 py-2 bg-primary-dark text-text-primary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red text-center text-2xl tracking-widest mb-4"
              placeholder="000000"
              maxLength={6}
              autoFocus
            />
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={close2FAModal}>Annuler</Button>
              <Button onClick={handle2FAVerify} disabled={twoFACode.length !== 6}>
                Activer la 2FA
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {show2FAModal && twoFAStep === 'disable' && (
        <Modal isOpen={show2FAModal && twoFAStep === 'disable'} onClose={close2FAModal} size="sm">
          <div className="p-6 text-center">
            <Shield size={32} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-display font-bold text-text-primary mb-2">Désactiver la 2FA</h3>
            <p className="text-sm text-text-secondary mb-4">
              Entrez le code à 6 chiffres généré par votre application pour confirmer.
            </p>
            <input
              value={twoFACode}
              onChange={(e) => setTwoFACode(e.target.value)}
              className="w-full px-3 py-2 bg-primary-dark text-text-primary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red text-center text-2xl tracking-widest mb-4"
              placeholder="000000"
              maxLength={6}
              autoFocus
            />
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={close2FAModal}>Annuler</Button>
              <Button variant="danger" onClick={handle2FADisable} disabled={twoFACode.length !== 6}>
                Désactiver
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {showDeleteModal && deleteStep === 1 && (
        <Modal isOpen={showDeleteModal && deleteStep === 1} onClose={closeDeleteModal} size="sm">
          <div className="p-6 text-center">
            <Trash2 size={32} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-display font-bold text-text-primary mb-2">Supprimer votre compte ?</h3>
            <p className="text-sm text-text-secondary mb-6">
              Cette action est irréversible. Après 30 jours, toutes vos données seront définitivement effacées.
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={closeDeleteModal}>Annuler</Button>
              <Button variant="danger" onClick={handleDeleteAccount}>Continuer</Button>
            </div>
          </div>
        </Modal>
      )}

      {showDeleteModal && deleteStep === 2 && (
        <Modal isOpen={showDeleteModal && deleteStep === 2} onClose={closeDeleteModal} size="sm">
          <div className="p-6 text-center">
            <Trash2 size={32} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-display font-bold text-text-primary mb-2">Confirmation finale</h3>
            <p className="text-sm text-text-secondary mb-4">
              Tapez <span className="font-bold text-text-primary">SUPPRIMER</span> pour confirmer.
            </p>
            <input
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="w-full px-3 py-2 bg-primary-dark text-text-primary rounded-lg border border-[rgba(255,255,255,0.08)] focus:outline-none focus:border-accent-red text-center mb-4"
              placeholder="SUPPRIMER"
            />
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={closeDeleteModal}>Annuler</Button>
              <Button variant="danger" onClick={handleDeleteAccount} disabled={deleteConfirmText !== 'SUPPRIMER'}>
                Confirmer la suppression
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

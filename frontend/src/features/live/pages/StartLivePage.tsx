import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateLiveStream } from '../hooks/useLive'
import { LiveAudience } from '../types'
import { Camera, Radio } from 'lucide-react'
import { clsx } from 'clsx'

const audienceOptions: { value: LiveAudience; label: string; desc: string }[] = [
  { value: 'PUBLIC', label: 'Public', desc: 'Visible par tout le monde' },
  { value: 'FOLLOWERS', label: 'Abonnés', desc: 'Visible par vos abonnés uniquement' },
  { value: 'PRIVATE', label: 'Privé', desc: 'Visible par les personnes invitées' },
]

export default function StartLivePage() {
  const navigate = useNavigate()
  const { mutate: createStream, isPending } = useCreateLiveStream()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [audience, setAudience] = useState<LiveAudience>('PUBLIC')
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState('')

  useEffect(() => {
    const video = videoRef.current

    return () => {
      const refStream = video?.srcObject as MediaStream | null
      if (refStream) {
        refStream.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  const toggleCamera = async () => {
    if (cameraActive) {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((t) => t.stop())
        videoRef.current.srcObject = null
      }
      setCameraActive(false)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      if (videoRef.current) videoRef.current.srcObject = stream
      setCameraActive(true)
      setCameraError('')
    } catch {
      setCameraError('Caméra non disponible')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    createStream(
      { title: title.trim(), description: description.trim() || undefined, audience },
      { onSuccess: () => navigate('/live') }
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <Radio size={24} className="text-accent-red" />
        <h1 className="text-2xl font-display font-bold text-text-primary">Lancer un live</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Camera preview */}
        <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          {!cameraActive && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary-dark/80">
              <Camera size={48} className="text-text-secondary mb-2" />
              <p className="text-text-secondary text-sm">Aperçu de la caméra</p>
            </div>
          )}
          {cameraError && (
            <div className="absolute top-2 left-2 px-2 py-0.5 bg-red-600/80 text-white text-xs rounded">
              {cameraError}
            </div>
          )}
          <button
            type="button"
            onClick={toggleCamera}
            className={clsx(
              'absolute bottom-3 right-3 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
              cameraActive
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.2)]'
            )}
          >
            {cameraActive ? 'Éteindre la caméra' : 'Activer la caméra'}
          </button>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Titre du live *</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="Donnez un titre à votre live"
            className="w-full bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.12)] rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-accent-red placeholder-text-secondary"
            required
          />
          <p className="text-xs text-text-secondary mt-1">{title.length}/120</p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            rows={4}
            placeholder="Décrivez votre live (optionnel)"
            className="w-full bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.12)] rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:ring-1 focus:ring-accent-red placeholder-text-secondary resize-none"
          />
          <p className="text-xs text-text-secondary mt-1">{description.length}/2000</p>
        </div>

        {/* Audience */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">Audience</label>
          <div className="grid sm:grid-cols-3 gap-2">
            {audienceOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAudience(opt.value)}
                className={clsx(
                  'text-left p-3 rounded-lg border transition-colors',
                  audience === opt.value
                    ? 'border-accent-red bg-accent-red/10'
                    : 'border-[rgba(255,255,255,0.12)] hover:border-[rgba(255,255,255,0.2)]'
                )}
              >
                <p className="text-sm font-medium text-text-primary">{opt.label}</p>
                <p className="text-xs text-text-secondary mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={!title.trim() || isPending}
            className="flex items-center gap-2 px-6 py-2.5 bg-accent-red text-white rounded-lg text-sm font-medium hover:bg-[#d63a52] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Création...' : 'Lancer le live'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2.5 text-text-secondary hover:text-text-primary text-sm transition-colors"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}

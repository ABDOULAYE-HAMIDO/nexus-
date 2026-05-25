import { useState } from 'react'
import {
  Ear,
  Keyboard,
  Image,
  Captions,
  Eye,
} from 'lucide-react'

interface ToggleItemProps {
  icon: React.ReactNode
  title: string
  description: string
  enabled: boolean
  onChange: (v: boolean) => void
}

function ToggleItem({ icon, title, description, enabled, onChange }: ToggleItemProps) {
  return (
    <div className="flex items-start gap-4 py-4">
      <div className="w-10 h-10 rounded-lg bg-accent-blue/20 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-text-primary font-display font-medium text-sm">{title}</h4>
        <p className="text-text-secondary text-xs mt-1">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 mt-1 ${
          enabled ? 'bg-accent-red' : 'bg-[rgba(255,255,255,0.15)]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
            enabled ? 'translate-x-5' : ''
          }`}
        />
      </button>
    </div>
  )
}

export default function AccessibilitySection() {
  const [altText, setAltText] = useState(false)
  const [autoCaptions, setAutoCaptions] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-display font-bold text-text-primary mb-1">Accessibilité</h2>
        <p className="text-sm text-text-secondary">
          Options d'accessibilité pour améliorer votre expérience sur Nexus
        </p>
      </div>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Ear size={18} className="text-accent-red" />
          Lecteur d'écran
        </h3>
        <div className="bg-primary-dark rounded-lg p-4 border border-[rgba(255,255,255,0.08)]">
          <p className="text-text-secondary text-sm">
            Nexus est compatible avec les lecteurs d'écran courants (NVDA, JAWS, VoiceOver, TalkBack).
            Tous les éléments interactifs sont munis de labels ARIA appropriés pour garantir une
            navigation fluide avec un lecteur d'écran.
          </p>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Keyboard size={18} className="text-accent-red" />
          Navigation clavier
        </h3>
        <div className="bg-primary-dark rounded-lg p-4 border border-[rgba(255,255,255,0.08)]">
          <p className="text-text-secondary text-sm">
            L'ensemble de l'interface est navigable au clavier. Utilisez <kbd className="px-1.5 py-0.5 bg-secondary-dark rounded text-text-primary text-xs border border-[rgba(255,255,255,0.08)]">Tab</kbd> / <kbd className="px-1.5 py-0.5 bg-secondary-dark rounded text-text-primary text-xs border border-[rgba(255,255,255,0.08)]">Shift+Tab</kbd> pour vous déplacer entre les éléments,{' '}
            <kbd className="px-1.5 py-0.5 bg-secondary-dark rounded text-text-primary text-xs border border-[rgba(255,255,255,0.08)]">Enter</kbd> / <kbd className="px-1.5 py-0.5 bg-secondary-dark rounded text-text-primary text-xs border border-[rgba(255,255,255,0.08)]">Espace</kbd> pour activer, et les touches fléchées pour naviguer dans les listes et menus.
          </p>
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Image size={18} className="text-accent-red" />
          Texte alternatif
        </h3>
        <div className="divide-y divide-[rgba(255,255,255,0.05)]">
          <ToggleItem
            icon={<Image size={18} className="text-accent-blue" />}
            title="Génération automatique IA"
            description="Générer automatiquement des descriptions textuelles pour les images sans texte alternatif via notre outil IA"
            enabled={altText}
            onChange={setAltText}
          />
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Captions size={18} className="text-accent-red" />
          Sous-titres
        </h3>
        <div className="divide-y divide-[rgba(255,255,255,0.05)]">
          <ToggleItem
            icon={<Captions size={18} className="text-accent-blue" />}
            title="Sous-titres automatiques"
            description="Activer les sous-titres automatiques sur toutes les vidéos publiées sur la plateforme"
            enabled={autoCaptions}
            onChange={setAutoCaptions}
          />
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Eye size={18} className="text-accent-red" />
          Animations
        </h3>
        <div className="divide-y divide-[rgba(255,255,255,0.05)]">
          <ToggleItem
            icon={<Eye size={18} className="text-accent-blue" />}
            title="Réduction des animations"
            description="Réduire les animations et les transitions de l'interface. Respecte la préférence système prefers-reduced-motion."
            enabled={reducedMotion}
            onChange={setReducedMotion}
          />
        </div>
      </section>
    </div>
  )
}

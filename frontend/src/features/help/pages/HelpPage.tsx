import { BookOpen, ShieldCheck, Sparkles, MessageCircleQuestion } from 'lucide-react'

const sections = [
  {
    title: 'Démarrer',
    icon: Sparkles,
    description: 'Découvrez les bases de NEXUS, les flux principaux et les modalités de publication.',
    bullets: ['Consultez le feed personnalisé et l’explore.', 'Publiez une note, une question ou un article.', 'Accédez facilement à votre profil et à vos paramètres.'],
  },
  {
    title: 'Sécurité & confidentialité',
    icon: ShieldCheck,
    description: 'Les protections de votre compte et les réglages de visibilité sont centralisés dans les paramètres.',
    bullets: ['Gérez vos informations sensibles et votre confidentialité.', 'Contrôlez qui peut voir votre activité.', 'Révisez votre abonnement premium et vos préférences.'],
  },
  {
    title: 'Besoin d’aide ?',
    icon: MessageCircleQuestion,
    description: 'Consultez nos guides et contactez le support depuis votre espace paramètres.',
    bullets: ['Accédez à votre centre de réglages.', 'Restez informé des nouveautés de la plateforme.', 'Partagez vos retours et améliorez l’expérience.'],
  },
]

export default function HelpPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 py-4 lg:py-6">
      <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[var(--bg-card)] px-5 py-6 shadow-[var(--shadow-app)]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent-red/10 text-accent-red">
            <BookOpen size={20} />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-accent-red">Aide</p>
            <h1 className="font-display text-2xl font-bold text-text-primary">Centre d’aide NEXUS</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-text-secondary">
          Notre objectif est de rendre l’expérience fluide, lisible et cohérente avec les fonctionnalités déjà disponibles dans le backend.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <article key={section.title} className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[var(--bg-card)] px-4 py-5 shadow-[var(--shadow-app)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10 text-accent-blue">
                <Icon size={18} />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-text-primary">{section.title}</h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{section.description}</p>
              <ul className="mt-4 space-y-2 text-sm text-text-secondary">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>• {bullet}</li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </div>
  )
}

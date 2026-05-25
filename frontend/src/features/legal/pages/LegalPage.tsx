import { useLocation } from 'react-router-dom'

const pages = {
  '/cgu': {
    title: 'Conditions générales d’utilisation',
    summary: 'Les CGU définissent l’usage de la plateforme, la conduite attendue et les responsabilités de chaque contributeur.',
    details: [
      'Vous vous engagez à respecter les règles de la communauté et à produire un contenu pertinent.',
      'L’équipe NEXUS peut limiter l’accès à certains services en cas de non-respect des conditions.',
      'Les contenus publiés restent soumis aux mécanismes de modération et de signalement.',
    ],
  },
  '/privacy': {
    title: 'Politique de confidentialité',
    summary: 'Vos données sont traitées avec une logique de sécurité, de minimisation et de transparence.',
    details: [
      'Les informations personnelles sont utilisées pour l’authentification, la personnalisation et la sécurité.',
      'Vous pouvez gérer vos préférences de confidentialité depuis votre compte.',
      'Les données sensibles ne sont jamais diffusées sans finalité explicite.',
    ],
  },
  '/cookies': {
    title: 'Politique cookies',
    summary: 'Les cookies aident à mémoriser votre session, à améliorer la stabilité et à mesurer l’usage.',
    details: [
      'Les cookies essentiels sont nécessaires au bon fonctionnement du site.',
      'Les cookies analytiques permettent d’identifier les parcours les plus utiles.',
      'Vous pouvez ajuster vos préférences depuis votre navigateur et vos paramètres.',
    ],
  },
  '/legal': {
    title: 'Mentions légales',
    summary: 'Les mentions légales récapitulent l’identité de l’éditeur et les informations de conformité.',
    details: [
      'NEXUS est une plateforme de social learning et de collaboration.',
      'Les contenus sont fournis à titre informatif et peuvent évoluer selon les mises à jour.',
      'Les internautes peuvent signaler tout contenu problématique via les outils de modération.',
    ],
  },
  '/about': {
    title: 'À propos de NEXUS',
    summary: 'NEXUS vise à unir apprentissage, collaboration et échanges professionnels autour d’un espace humain.',
    details: [
      'La plateforme met l’accent sur l’éducation, la communauté et le partage de connaissances.',
      'L’interface est pensée pour rester cohérente entre mobile, web et applications associées.',
      'Nos équipes travaillent en continu pour aligner l’expérience avec les besoins de l’écosystème.',
    ],
  },
} as const

export default function LegalPage() {
  const location = useLocation()
  const current = pages[location.pathname as keyof typeof pages] ?? pages['/legal']

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 py-4 lg:py-6">
      <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[var(--bg-card)] px-5 py-6 shadow-[var(--shadow-app)]">
        <p className="text-sm uppercase tracking-[0.2em] text-accent-red">Informations légales</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-text-primary">{current.title}</h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">{current.summary}</p>
      </div>

      <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[var(--bg-card)] px-5 py-5 shadow-[var(--shadow-app)]">
        <ul className="space-y-3 text-sm leading-6 text-text-secondary">
          {current.details.map((detail) => (
            <li key={detail}>• {detail}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

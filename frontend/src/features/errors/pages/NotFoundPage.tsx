import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
      <h1 className="text-6xl font-bold text-text-secondary">404</h1>
      <p className="text-lg text-text-secondary">Page introuvable</p>
      <Link to="/" className="inline-flex items-center gap-2 text-accent-blue hover:underline">
        <Home size={16} /> Retour à l'accueil
      </Link>
    </div>
  )
}

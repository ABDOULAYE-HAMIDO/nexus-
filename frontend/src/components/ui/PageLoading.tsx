import { Loader2 } from 'lucide-react'

interface PageLoadingProps {
  text?: string
}

export function PageLoading({ text = 'Chargement…' }: PageLoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
      <Loader2 size={32} className="animate-spin text-accent-red mb-4" />
      <p className="text-sm text-text-secondary">{text}</p>
    </div>
  )
}

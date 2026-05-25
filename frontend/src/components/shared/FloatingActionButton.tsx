import { Plus } from 'lucide-react'

interface FloatingActionButtonProps {
  onClick: () => void
}

export function FloatingActionButton({ onClick }: FloatingActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-accent-red to-accent-blue text-white shadow-lg shadow-accent-red/25 hover:shadow-accent-red/40 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center"
      aria-label="Créer une publication"
    >
      <Plus size={24} />
    </button>
  )
}

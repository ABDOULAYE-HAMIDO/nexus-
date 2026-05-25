import { MessageSquare, FileText, HelpCircle, Swords, Link, Image, Video, File, BarChart3, Calendar } from 'lucide-react'
import { clsx } from 'clsx'
import { PostType } from '../../types'

interface TypeSelectorProps {
  value: PostType
  onChange: (type: PostType) => void
}

const types: { key: PostType; icon: typeof MessageSquare; label: string }[] = [
  { key: 'short', icon: MessageSquare, label: 'Post court' },
  { key: 'article', icon: FileText, label: 'Article' },
  { key: 'question', icon: HelpCircle, label: 'Question' },
  { key: 'debate', icon: Swords, label: 'Débat' },
  { key: 'link', icon: Link, label: 'Lien' },
  { key: 'photo', icon: Image, label: 'Photo' },
  { key: 'video', icon: Video, label: 'Vidéo' },
  { key: 'document', icon: File, label: 'Document' },
  { key: 'poll', icon: BarChart3, label: 'Sondage' },
  { key: 'event', icon: Calendar, label: 'Événement' },
]

export function TypeSelector({ value, onChange }: TypeSelectorProps) {
  return (
    <div className="flex gap-1 p-1 bg-primary-dark rounded-lg">
      {types.map((type) => {
        const Icon = type.icon
        return (
          <button
            key={type.key}
            onClick={() => onChange(type.key)}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors',
              value === type.key
                ? 'bg-accent-red text-white'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            <Icon size={14} />
            {type.label}
          </button>
        )
      })}
    </div>
  )
}

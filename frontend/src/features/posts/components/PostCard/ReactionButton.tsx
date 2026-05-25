import { useState } from 'react'
import { ThumbsUp, Brain, Sparkles, HelpCircle, Handshake, Swords } from 'lucide-react'
import { clsx } from 'clsx'
import { ReactionType } from '../../types'

interface ReactionButtonProps {
  reactionType: ReactionType | null
  reactionsCount: number
  onReaction: (type: ReactionType) => void
  onRemoveReaction: () => void
}

const REACTIONS: { type: ReactionType; icon: typeof ThumbsUp; label: string }[] = [
  { type: 'like', icon: ThumbsUp, label: 'Apprécier' },
  { type: 'brilliant', icon: Brain, label: 'Brillant' },
  { type: 'inspiring', icon: Sparkles, label: 'Inspirant' },
  { type: 'question', icon: HelpCircle, label: 'Questionner' },
  { type: 'support', icon: Handshake, label: 'Soutenir' },
  { type: 'challenge', icon: Swords, label: 'Challenger' },
]

const REACTION_ICONS: Record<string, typeof ThumbsUp> = {
  like: ThumbsUp,
  brilliant: Brain,
  inspiring: Sparkles,
  question: HelpCircle,
  support: Handshake,
  challenge: Swords,
}

export function ReactionButton({ reactionType, reactionsCount, onReaction, onRemoveReaction }: ReactionButtonProps) {
  const [showPicker, setShowPicker] = useState(false)
  const ActiveIcon = reactionType ? REACTION_ICONS[reactionType] || ThumbsUp : ThumbsUp

  const handleClick = () => {
    if (reactionType) {
      onRemoveReaction()
    } else {
      onReaction('like')
    }
  }

  const handleSelect = (type: ReactionType) => {
    setShowPicker(false)
    if (reactionType === type) {
      onRemoveReaction()
    } else {
      onReaction(type)
    }
  }

  return (
    <div className="relative">
      <button
        aria-label={reactionType ? 'Supprimer la réaction' : 'Réagir'}
        onClick={handleClick}
        onMouseEnter={() => setShowPicker(true)}
        onMouseLeave={() => setShowPicker(false)}
        className={clsx(
          'flex items-center gap-1.5 text-sm transition-colors',
          reactionType ? 'text-accent-red' : 'text-text-secondary hover:text-accent-red'
        )}
      >
        <ActiveIcon size={16} />
        {reactionsCount > 0 && <span>{reactionsCount}</span>}
      </button>
      {showPicker && (
        <div
          className="absolute bottom-full left-0 mb-2 flex gap-1 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-full p-1.5 shadow-xl z-20"
          onMouseEnter={() => setShowPicker(true)}
          onMouseLeave={() => setShowPicker(false)}
        >
          {REACTIONS.map((reaction) => {
            const Icon = reaction.icon
            const isActive = reactionType === reaction.type
            return (
              <button
                key={reaction.type}
                title={reaction.label}
                aria-label={reaction.label}
                onClick={() => handleSelect(reaction.type)}
                className={clsx(
                  'p-1.5 rounded-full transition-colors',
                  isActive
                    ? 'bg-accent-red/20 text-accent-red'
                    : 'hover:bg-[rgba(255,255,255,0.1)] text-text-secondary hover:text-accent-red'
                )}
              >
                <Icon size={18} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

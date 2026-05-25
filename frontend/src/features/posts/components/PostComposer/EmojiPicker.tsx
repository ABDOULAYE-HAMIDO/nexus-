import { useState, useRef, useEffect } from 'react'
import { Smile } from 'lucide-react'

interface EmojiPickerProps {
  onSelect: (emoji: string) => void
}

const EMOJIS = [
  '😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂',
  '😉', '😌', '😍', '🥰', '😘', '😗', '😋', '😛', '😜', '🤪',
  '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁',
  '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😡', '🤬',
  '👍', '👎', '👏', '🙌', '🤝', '💪', '✌️', '🤞', '🧠', '🔥',
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💯', '✨',
  '🌟', '⭐', '💡', '📚', '🎯', '🎓', '🏆', '🚀', '💎', '🌍',
  '🌿', '☀️', '🌈', '⚡', '🌊', '🔥', '🍃', '💫', '🎭', '📖',
]

export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.06)] transition-colors"
        title="Emoji"
      >
        <Smile size={16} />
      </button>
      {open && (
        <div className="absolute bottom-full left-0 mb-2 z-30 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-2 shadow-xl w-[280px]">
          <div className="grid grid-cols-10 gap-0.5 max-h-40 overflow-y-auto">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => { onSelect(emoji); setOpen(false) }}
                className="p-1 hover:bg-[rgba(255,255,255,0.08)] rounded text-lg transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

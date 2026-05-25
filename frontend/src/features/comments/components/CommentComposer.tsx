import { useState, useRef } from 'react'
import { Image, X } from 'lucide-react'
import { Avatar } from '@/components/shared/Avatar'
import { useAuthStore } from '@/store/authStore'

interface CommentComposerProps {
  postId: number
  parentId?: number | null
  parentAuthor?: string
  onSubmit: (content: string, image?: File | null) => void
  onCancel?: () => void
  autoFocus?: boolean
}

export function CommentComposer({ parentId, parentAuthor, onSubmit, onCancel, autoFocus }: CommentComposerProps) {
  const user = useAuthStore((state) => state.user)
  const [content, setContent] = useState(parentAuthor ? `@${parentAuthor} ` : '')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const showPreview = Boolean(preview)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    onSubmit(content.trim(), image)
    setContent('')
    setImage(null)
    setPreview(null)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') {
      handleSubmit(e)
    }
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert('L\'image ne doit pas dépasser 2 Mo')
      return
    }
    if (!file.type.startsWith('image/')) {
      alert('Format non supporté')
      return
    }
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  return (
    <form onSubmit={handleSubmit} className={parentId ? 'space-y-2' : 'flex items-start gap-3'}>
      {!parentId && <Avatar src={user?.avatar_url} username={user?.username} size="sm" />}
      <div className="flex-1 min-w-0">
        <div className="bg-primary-dark rounded-lg px-3 py-2 border border-[rgba(255,255,255,0.08)]">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={parentId ? 'Écrire une réponse...' : 'Écrire un commentaire...'}
            maxLength={1000}
            rows={content.length > 80 ? 3 : 1}
            className="w-full bg-transparent text-sm text-text-primary placeholder-text-secondary focus:outline-none resize-none"
            autoFocus={autoFocus}
          />
          {preview && (
            <div className="relative mt-2 inline-block">
              <img src={preview} alt="Aperçu" className="max-h-32 rounded-lg" />
              <button type="button" onClick={() => { setImage(null); setPreview(null) }} className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white"><X size={12} /></button>
            </div>
          )}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-1">
              <label className="p-1 text-text-secondary hover:text-text-primary cursor-pointer transition-colors rounded hover:bg-[rgba(255,255,255,0.05)]">
                <Image size={16} />
                <input type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
              </label>
              <span className="text-[10px] text-text-secondary">{content.length}/1000</span>
            </div>
            <div className="flex items-center gap-2">
              {showPreview && (
                <div className="bg-primary-dark rounded-lg p-3 border border-[rgba(255,255,255,0.08)] max-h-48 overflow-y-auto text-sm text-text-primary whitespace-pre-wrap">
                  {content || 'Aucun contenu à prévisualiser'}
                </div>
              )}
              {onCancel && (
                <button type="button" onClick={onCancel} className="text-xs text-text-secondary hover:text-text-primary">Annuler</button>
              )}
              {content.trim() && (
                <button type="submit" className="text-sm font-medium text-accent-red hover:text-[#d63a52]">Publier</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}

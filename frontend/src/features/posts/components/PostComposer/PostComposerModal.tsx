import { useEffect } from 'react'
import { X, Plus } from 'lucide-react'
import { PostComposerForm } from './PostComposerForm'
import { CreatePostPayload } from '../../types'

interface PostComposerModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (payload: CreatePostPayload) => void
}

export function PostComposerModal({ open, onClose, onSubmit }: PostComposerModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-primary-dark rounded-xl border border-[rgba(255,255,255,0.1)] shadow-2xl w-full max-w-[600px] mx-4 animate-in fade-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(255,255,255,0.08)]">
          <h2 className="text-sm font-semibold text-text-primary">Créer une publication</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[rgba(255,255,255,0.06)] text-text-secondary hover:text-text-primary transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <PostComposerForm onSubmit={onSubmit} autoFocus />
      </div>
    </div>
  )
}

interface PostComposerTriggerProps {
  onOpen: () => void
}

export function PostComposerTrigger({ onOpen }: PostComposerTriggerProps) {
  return (
    <div className="bg-secondary-dark rounded-xl p-4 border border-[rgba(255,255,255,0.08)] cursor-pointer" onClick={onOpen}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-red to-accent-blue flex items-center justify-center shrink-0">
          <Plus size={18} className="text-white" />
        </div>
        <p className="text-sm text-text-secondary">Qu'avez-vous à partager aujourd'hui ?</p>
      </div>
    </div>
  )
}

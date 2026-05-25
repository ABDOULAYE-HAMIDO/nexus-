import { useState, useRef } from 'react'
import { Send, Paperclip, X, Loader2 } from 'lucide-react'
import { mediaService } from '@/services/mediaService'
import { SendMessagePayload } from '../types'

interface MessageInputProps {
  onSend: (payload: string | SendMessagePayload) => void
  onTyping?: (isTyping: boolean) => void
  disabled?: boolean
}

export function MessageInput({ onSend, onTyping, disabled }: MessageInputProps) {
  const [content, setContent] = useState('')
  const [uploading, setUploading] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (uploading) return
    if (fileName) {
      return
    }
    if (!content.trim()) return
    onSend(content.trim())
    setContent('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleChange = (value: string) => {
    setContent(value)
    onTyping?.(value.trim().length > 0)
    if (!value.trim()) {
      onTyping?.(false)
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setFileName(file.name)
    try {
      const media = await mediaService.upload(file)
      onSend({
        content: file.name,
        message_type: media.media_type === 'image' ? 'image' : media.media_type === 'video' ? 'video' : media.media_type === 'audio' ? 'audio' : 'file',
        media_id: media.id,
      })
    } catch {
      setFileName(null)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handlePaperclipClick = () => {
    fileInputRef.current?.click()
  }

  const handleCancelFile = () => {
    setFileName(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2 p-4 border-t border-[rgba(255,255,255,0.08)]">
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.rar,.7z"
      />
      <button
        type="button"
        onClick={handlePaperclipClick}
        disabled={uploading}
        className="p-2 text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50"
      >
        {uploading ? <Loader2 size={18} className="animate-spin" /> : <Paperclip size={18} />}
      </button>
      <div className="flex-1 bg-primary-dark rounded-xl px-4 py-2">
        {fileName && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <span className="text-xs text-accent-blue truncate">{fileName}</span>
            <button type="button" onClick={handleCancelFile} className="text-text-secondary hover:text-red-500">
              <X size={12} />
            </button>
          </div>
        )}
        <textarea
          ref={inputRef}
          value={content}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={uploading ? 'Téléversement en cours...' : fileName ? 'Ajouter un message...' : 'Écrire un message...'}
          rows={1}
          disabled={disabled || uploading}
          className="w-full bg-transparent text-sm text-text-primary placeholder-text-secondary resize-none focus:outline-none max-h-32"
        />
      </div>
      <button
        type="submit"
        disabled={(!content.trim() && !fileName) || uploading || disabled}
        className="p-2 rounded-full bg-accent-red text-white hover:bg-[#d63a52] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Send size={18} />
      </button>
    </form>
  )
}

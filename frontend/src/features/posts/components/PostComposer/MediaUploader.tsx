import { useCallback } from 'react'
import { Upload } from 'lucide-react'
import { MediaFile } from '@/types/global.types'

interface MediaUploaderProps {
  media: MediaFile[]
  uploading: boolean
  onUpload: (files: FileList) => void
  maxFiles?: number
}

export function MediaUploader({ media, uploading, onUpload, maxFiles = 4 }: MediaUploaderProps) {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files.length > 0) onUpload(e.dataTransfer.files)
  }, [onUpload])

  if (media.length >= maxFiles) return null

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="relative border-2 border-dashed border-[rgba(255,255,255,0.1)] rounded-lg p-4 text-center cursor-pointer hover:border-accent-red/50 transition-colors"
    >
      <input
        type="file"
        multiple
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
        onChange={(e) => e.target.files && onUpload(e.target.files)}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
      {uploading ? (
        <div className="flex items-center justify-center gap-2 text-text-secondary">
          <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Upload en cours...</span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 text-text-secondary">
          <Upload size={20} />
          <span className="text-sm">Glissez vos fichiers ou cliquez pour ajouter</span>
        </div>
      )}
    </div>
  )
}

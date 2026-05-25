import { FileText, Download, ExternalLink } from 'lucide-react'
import { clsx } from 'clsx'

interface DocumentPreviewProps {
  url: string
  filename: string
  fileSize?: number
  fileType?: string
  className?: string
}

export function DocumentPreview({ url, filename, fileSize, fileType, className }: DocumentPreviewProps) {
  const formatSize = (bytes?: number) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} o`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
  }

  return (
    <div className={clsx('flex items-center gap-3 p-3 bg-secondary-dark rounded-lg', className)}>
      <div className="shrink-0 p-2 bg-accent-blue/20 rounded-lg">
        <FileText size={20} className="text-accent-blue" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary truncate">{filename}</p>
        {(fileSize || fileType) && (
          <p className="text-xs text-text-secondary">{[fileType, formatSize(fileSize)].filter(Boolean).join(' • ')}</p>
        )}
      </div>
      <div className="flex gap-1 shrink-0">
        <a href={url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-text-secondary hover:text-text-primary">
          <ExternalLink size={16} />
        </a>
        <a href={url} download={filename} className="p-1.5 text-text-secondary hover:text-text-primary">
          <Download size={16} />
        </a>
      </div>
    </div>
  )
}

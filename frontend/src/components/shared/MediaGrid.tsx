import { MediaFile } from '@/types/global.types'
import { LazyImage } from './LazyImage'
import { VideoPlayer } from './VideoPlayer'
import { clsx } from 'clsx'

interface MediaGridProps {
  media: MediaFile[]
  onMediaClick?: (index: number) => void
  className?: string
}

export function MediaGrid({ media, onMediaClick, className }: MediaGridProps) {
  if (media.length === 0) return null

  const gridClass = media.length === 1 ? 'grid-cols-1' : media.length === 2 ? 'grid-cols-2' : 'grid-cols-2'

  return (
    <div className={clsx('grid gap-1 rounded-xl overflow-hidden', gridClass, className)}>
      {media.slice(0, 4).map((file, index) => (
        <div
          key={file.id}
          className="relative cursor-pointer group"
          onClick={() => onMediaClick?.(index)}
        >
          {file.media_type === 'video' ? (
            <VideoPlayer src={file.url} />
          ) : (
            <LazyImage
              src={file.thumbnail_url || file.url}
              alt=""
              className="aspect-square"
            />
          )}
          {index === 3 && media.length > 4 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white text-2xl font-bold">+{media.length - 4}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

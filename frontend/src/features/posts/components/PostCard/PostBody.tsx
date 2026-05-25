import { MediaGrid } from '@/components/shared/MediaGrid'
import { TextWithLinks } from '@/components/shared/TextWithLinks'
import { MediaFile } from '@/types/global.types'

interface PostBodyProps {
  content: string
  media: MediaFile[]
  onMediaClick?: (index: number) => void
  isHtml?: boolean
}

export function PostBody({ content, media, onMediaClick, isHtml }: PostBodyProps) {
  return (
    <div className="mt-3">
      {content && (
        isHtml ? (
          <div
            className="text-text-primary text-sm leading-relaxed prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : (
          <div className="text-text-primary text-sm leading-relaxed whitespace-pre-wrap">
            <TextWithLinks text={content} />
          </div>
        )
      )}
      {media.length > 0 && (
        <div className="mt-3">
          <MediaGrid media={media} onMediaClick={onMediaClick} />
        </div>
      )}
    </div>
  )
}

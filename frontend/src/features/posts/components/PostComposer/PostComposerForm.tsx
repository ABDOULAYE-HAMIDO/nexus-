import { useState, useRef, useCallback, useMemo } from 'react'
import { X, Send } from 'lucide-react'
import { Avatar } from '@/components/shared/Avatar'
import { Button } from '@/components/ui/Button'
import { TypeSelector } from './TypeSelector'
import { AudienceSelector } from './AudienceSelector'
import { MediaUploader } from './MediaUploader'
import { ComposerToolbar } from './ComposerToolbar'
import { CharacterCounter, LIMITS } from './CharacterCounter'
import { PollOptionsEditor } from './PollOptionsEditor'
import { TagsDomainSelector } from './TagsDomainSelector'
import { LinkPreviewInput } from './LinkPreviewInput'
import { SchedulePicker } from './SchedulePicker'
import { LocationPicker } from './LocationPicker'
import { EmojiPicker } from './EmojiPicker'
import { MentionDropdown } from './MentionDropdown'
import { HashtagDropdown } from './HashtagDropdown'
import { TipTapEditor } from './TipTapEditor'
import { useUploadMedia } from '../../hooks/useUploadMedia'
import { PostType, Audience, CreatePostPayload } from '../../types'
import { MediaFile } from '@/types/global.types'
import { useAuthStore } from '@/store/authStore'

interface PostComposerFormProps {
  onSubmit: (payload: CreatePostPayload) => void
  compact?: boolean
  autoFocus?: boolean
}

type ActivePanel = 'poll' | 'link' | 'location' | 'emoji' | 'tags' | 'schedule' | null

interface AutocompleteState {
  type: 'mention' | 'hashtag' | null
  query: string
  startPos: number
}

export function PostComposerForm({ onSubmit, compact, autoFocus }: PostComposerFormProps) {
  const user = useAuthStore((state) => state.user)
  const [content, setContent] = useState('')
  const [postType, setPostType] = useState<PostType>('short')
  const [audience, setAudience] = useState<Audience>('public')
  const [media, setMedia] = useState<MediaFile[]>([])
  const [uploadErrors, setUploadErrors] = useState<string[]>([])
  const [activePanel, setActivePanel] = useState<ActivePanel>(null)
  const [pollOptions, setPollOptions] = useState<string[]>(['', ''])
  const [tags, setTags] = useState<string[]>([])
  const [domains, setDomains] = useState<string[]>([])
  const [linkUrl, setLinkUrl] = useState('')
  const [location, setLocation] = useState<{ name: string; address?: string } | null>(null)
  const [scheduledAt, setScheduledAt] = useState('')
  const [autocomplete, setAutocomplete] = useState<AutocompleteState>({ type: null, query: '', startPos: 0 })
  const uploadMedia = useUploadMedia()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [pendingMediaType, setPendingMediaType] = useState<string | null>(null)

  const charLimit = useMemo(() => LIMITS[postType] || 500, [postType])
  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, '')
  const charCount = postType === 'article' ? stripHtml(content).length : content.length

  const togglePanel = (panel: ActivePanel) => {
    setActivePanel((prev) => (prev === panel ? null : panel))
  }

  const handleTypeChange = (type: PostType) => {
    setPostType(type)
    if (type !== 'poll' && type !== 'link') {
      setLinkUrl('')
      setPollOptions(['', ''])
      setActivePanel(null)
    }
    if (type === 'link') togglePanel('link')
    if (type === 'poll') togglePanel('poll')
  }

  const detectAutocomplete = useCallback((value: string, cursorPos: number) => {
    const beforeCursor = value.slice(0, cursorPos)
    const lastAtIndex = beforeCursor.lastIndexOf('@')
    const lastHashIndex = beforeCursor.lastIndexOf('#')

    const lastNewline = beforeCursor.lastIndexOf('\n')
    const lastSpace = beforeCursor.lastIndexOf(' ')
    const lastBoundary = Math.max(lastNewline, lastSpace)

    if (lastAtIndex > lastBoundary) {
      const query = beforeCursor.slice(lastAtIndex + 1)
      if (!query.includes(' ') && query.length <= 50) {
        setAutocomplete({ type: 'mention', query, startPos: lastAtIndex })
        return
      }
    }

    if (lastHashIndex > lastBoundary) {
      const query = beforeCursor.slice(lastHashIndex + 1)
      if (!query.includes(' ') && query.length <= 50) {
        setAutocomplete({ type: 'hashtag', query, startPos: lastHashIndex })
        return
      }
    }

    setAutocomplete({ type: null, query: '', startPos: 0 })
  }, [])

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setContent(value)
    detectAutocomplete(value, e.target.selectionStart)
  }

  const handleContentKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (autocomplete.type && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Escape')) {
      return
    }
    if (autocomplete.type && e.key === 'Enter') {
      return
    }
  }

  const insertMention = (username: string) => {
    const before = content.slice(0, autocomplete.startPos)
    const after = content.slice(autocomplete.startPos)
    const afterCleaned = after.replace(/^@\w*/, '')
    const insert = `@${username} `
    const newContent = before + insert + afterCleaned
    setContent(newContent)
    setAutocomplete({ type: null, query: '', startPos: 0 })
    requestAnimationFrame(() => {
      const ta = textareaRef.current
      if (ta) {
        const pos = before.length + insert.length
        ta.selectionStart = ta.selectionEnd = pos
        ta.focus()
      }
    })
  }

  const insertHashtag = (tag: string) => {
    const before = content.slice(0, autocomplete.startPos)
    const after = content.slice(autocomplete.startPos)
    const afterCleaned = after.replace(/^#\w*/, '')
    const insert = `#${tag} `
    const newContent = before + insert + afterCleaned
    setContent(newContent)
    setAutocomplete({ type: null, query: '', startPos: 0 })
    if (!tags.includes(tag)) {
      setTags((prev) => [...prev, tag])
    }
    requestAnimationFrame(() => {
      const ta = textareaRef.current
      if (ta) {
        const pos = before.length + insert.length
        ta.selectionStart = ta.selectionEnd = pos
        ta.focus()
      }
    })
  }

  const buildPayload = useCallback((): CreatePostPayload => {
    const finalContent = postType === 'article' ? content.trim() : content.trim()
    const textContent = postType === 'article' ? stripHtml(finalContent) : finalContent
    const inlineTags = textContent.match(/#(\w+)/g)?.map((t) => t.slice(1)) || []
    return {
      content: finalContent,
      post_type: postType,
      audience,
      tags: [...new Set([...tags, ...inlineTags])],
      domains: domains.length > 0 ? domains : undefined,
      media_ids: media.map((m) => m.id),
      link_url: linkUrl || undefined,
      scheduled_at: scheduledAt || undefined,
      location: location ?? undefined,
      poll_options: postType === 'poll' && pollOptions.filter(Boolean).length >= 2
        ? pollOptions.filter(Boolean)
        : undefined,
    }
  }, [content, postType, audience, tags, domains, media, linkUrl, scheduledAt, location, pollOptions])

  const handleSubmit = () => {
    const hasContent = postType === 'article' ? stripHtml(content).trim().length > 0 : content.trim().length > 0
    if (!hasContent && media.length === 0 && postType !== 'poll') return
    if (postType === 'poll' && pollOptions.filter(Boolean).length < 2) return
    onSubmit(buildPayload())
    setContent('')
    setMedia([])
    setPostType('short')
    setAudience('public')
    setTags([])
    setDomains([])
    setLinkUrl('')
    setLocation(null)
    setScheduledAt('')
    setPollOptions(['', ''])
    setUploadErrors([])
    setActivePanel(null)
  }

  const triggerFileUpload = (mediaType: string) => {
    setPendingMediaType(mediaType)
    fileInputRef.current?.click()
  }

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || !pendingMediaType) return
    setUploadErrors([])
    const promises = Array.from(files).map(async (file) => {
      const mt = file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'image'
      return uploadMedia.mutateAsync({ file, mediaType: mt as 'image' | 'video' | 'audio' | 'document' })
        .then((response) => {
          const uploaded: MediaFile = {
            id: response.id,
            url: response.file_url,
            thumbnail_url: null,
            media_type: response.media_type,
          }
          setMedia((prev) => [...prev, uploaded])
        })
        .catch((err) => {
          const msg = err?.response?.data?.error || err?.message || `Échec upload: ${err?.message || 'inconnu'}`
          setUploadErrors((prev) => [...prev, msg])
        })
    })
    await Promise.all(promises)
    setPendingMediaType(null)
    if (e.target) e.target.value = ''
  }

  const handleEmojiSelect = (emoji: string) => {
    const ta = textareaRef.current
    if (!ta) {
      setContent((prev) => prev + emoji)
      return
    }
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const next = content.slice(0, start) + emoji + content.slice(end)
    setContent(next)
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = start + emoji.length
      ta.focus()
    })
    setActivePanel(null)
  }

  const handleMediaDrop = useCallback(async (files: FileList) => {
    setUploadErrors([])
    const promises = Array.from(files).map(async (file) => {
      const mt = file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'image'
      return uploadMedia.mutateAsync({ file, mediaType: mt as 'image' | 'video' | 'audio' | 'document' })
        .then((response) => {
          const uploaded: MediaFile = {
            id: response.id,
            url: response.file_url,
            thumbnail_url: null,
            media_type: response.media_type,
          }
          setMedia((prev) => [...prev, uploaded])
        })
        .catch((err) => {
          const msg = err?.response?.data?.error || err?.message || `Échec upload: ${err?.message || 'inconnu'}`
          setUploadErrors((prev) => [...prev, msg])
        })
    })
    await Promise.all(promises)
  }, [uploadMedia])

  const disableSubmit = () => {
    if (uploadMedia.isPending) return true
    if (postType === 'poll') return pollOptions.filter(Boolean).length < 2
    if (postType === 'article') return stripHtml(content).trim().length === 0 && media.length === 0
    return !content.trim() && media.length === 0
  }

  return (
    <div className={`bg-secondary-dark rounded-xl border border-[rgba(255,255,255,0.08)] ${compact ? '' : 'p-4'}`}>
      <div className="flex gap-3 p-4 pb-0">
        <Avatar src={user?.avatar_url} username={user?.username} size={compact ? 'sm' : 'md'} />
        <div className="flex-1 min-w-0">
          <TypeSelector value={postType} onChange={handleTypeChange} />

          <div className="relative mt-3">
            {postType === 'article' ? (
              <TipTapEditor
                content={content}
                onChange={setContent}
                placeholder="Rédigez votre article..."
              />
            ) : (
              <>
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={handleContentChange}
                  onKeyDown={handleContentKeyDown}
                  placeholder="Qu'avez-vous à partager aujourd'hui ?"
                  rows={compact ? 2 : 4}
                  maxLength={charLimit}
                  autoFocus={autoFocus}
                  className="w-full bg-transparent text-text-primary placeholder-text-secondary resize-none focus:outline-none text-sm leading-relaxed"
                />
                {autocomplete.type === 'mention' && autocomplete.query.length > 0 && (
                  <MentionDropdown
                    query={autocomplete.query}
                    onSelect={insertMention}
                    onClose={() => setAutocomplete({ type: null, query: '', startPos: 0 })}
                  />
                )}
                {autocomplete.type === 'hashtag' && autocomplete.query.length > 0 && (
                  <HashtagDropdown
                    query={autocomplete.query}
                    existingTags={tags}
                    onSelect={insertHashtag}
                    onClose={() => setAutocomplete({ type: null, query: '', startPos: 0 })}
                  />
                )}
              </>
            )}
          </div>

          {/* Media preview */}
          {media.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {media.map((file, i) => (
                <div key={file.id} className="relative w-20 h-20 rounded-lg overflow-hidden bg-primary-dark group">
                  {file.media_type === 'video' ? (
                    <video src={file.url} className="w-full h-full object-cover" />
                  ) : (
                    <img src={file.url} alt="" className="w-full h-full object-cover" />
                  )}
                  <button
                    onClick={() => setMedia((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 p-0.5 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} className="text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {uploadErrors.length > 0 && (
            <div className="mt-2 space-y-1">
              {uploadErrors.map((err, i) => (
                <p key={i} className="text-xs text-red-400 flex items-center gap-1">
                  <X size={12} />{err}
                </p>
              ))}
            </div>
          )}

          {/* Type-specific panels */}
          {activePanel === 'poll' && postType === 'poll' && (
            <PollOptionsEditor options={pollOptions} onChange={setPollOptions} />
          )}
          {activePanel === 'link' && (
            <LinkPreviewInput value={linkUrl} onChange={setLinkUrl} />
          )}
          {activePanel === 'location' && (
            <LocationPicker value={location} onChange={setLocation} />
          )}
          {activePanel === 'tags' && (
            <TagsDomainSelector
              tags={tags}
              domains={domains}
              onTagsChange={setTags}
              onDomainsChange={setDomains}
            />
          )}
          {activePanel === 'schedule' && (
            <SchedulePicker value={scheduledAt} onChange={setScheduledAt} />
          )}

          {/* Hidden file input for toolbar uploads */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
            onChange={handleFilesSelected}
            className="hidden"
          />
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-[rgba(255,255,255,0.08)] mt-3">
        <div className="flex items-center gap-1">
          <ComposerToolbar
            postType={postType}
            mediaCount={media.length}
            mediaUploading={uploadMedia.isPending}
            onMediaUpload={triggerFileUpload}
            onTogglePoll={() => togglePanel('poll')}
            onToggleLink={() => togglePanel('link')}
            onToggleLocation={() => togglePanel('location')}
            onToggleEmoji={() => togglePanel('emoji')}
            onToggleTagsDomain={() => togglePanel('tags')}
            onToggleSchedule={() => togglePanel('schedule')}
            showPoll={activePanel === 'poll'}
            showLink={activePanel === 'link'}
            showLocation={activePanel === 'location'}
            showTagsDomain={activePanel === 'tags'}
            showSchedule={activePanel === 'schedule'}
            hasLink={!!linkUrl}
          />
          <div className="w-px h-5 bg-[rgba(255,255,255,0.08)] mx-2" />
          <AudienceSelector value={audience} onChange={setAudience} />
        </div>
        <div className="flex items-center gap-3">
          {activePanel === 'emoji' && (
            <EmojiPicker onSelect={handleEmojiSelect} />
          )}
          <CharacterCounter current={charCount} max={charLimit} />
          <Button size="sm" loading={uploadMedia.isPending} onClick={handleSubmit} disabled={disableSubmit()}>
            <Send size={14} className="mr-1.5" />
            Publier
          </Button>
        </div>
      </div>

      {/* Drag-drop zone */}
      <MediaUploader
        media={media}
        uploading={uploadMedia.isPending}
        onUpload={handleMediaDrop}
      />
    </div>
  )
}

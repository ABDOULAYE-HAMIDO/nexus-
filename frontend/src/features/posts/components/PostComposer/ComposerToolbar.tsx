import {
  Image, Video, Music, BarChart3, Link, MapPin, Smile, Hash, Calendar,
} from 'lucide-react'

interface ToolbarButton {
  icon: typeof Image
  label: string
  key: string
  action: () => void
  disabled?: boolean
}

interface ComposerToolbarProps {
  postType: string
  mediaCount: number
  mediaUploading: boolean
  onMediaUpload: (type: string) => void
  onTogglePoll: () => void
  onToggleLink: () => void
  onToggleLocation: () => void
  onToggleEmoji: () => void
  onToggleTagsDomain: () => void
  onToggleSchedule: () => void
  showPoll: boolean
  showLink: boolean
  showLocation: boolean
  showTagsDomain: boolean
  showSchedule: boolean
  hasLink: boolean
}

export function ComposerToolbar({
  postType,
  mediaCount,
  mediaUploading,
  onMediaUpload,
  onTogglePoll,
  onToggleLink,
  onToggleLocation,
  onToggleEmoji,
  onToggleTagsDomain,
  onToggleSchedule,
  showPoll,
  showLink,
  showLocation,
  showTagsDomain,
  showSchedule,
  hasLink,
}: ComposerToolbarProps) {
  const isMediaType = ['photo', 'video', 'document'].includes(postType)
  const canAddPhoto = mediaCount < 10 && !isMediaType

  return (
    <div className="flex items-center gap-0.5">
      <ToolbarButton
        icon={Image}
        label="Photo"
        onClick={() => onMediaUpload('photo')}
        disabled={!canAddPhoto || mediaUploading}
      />
      <ToolbarButton
        icon={Video}
        label="Vidéo"
        onClick={() => onMediaUpload('video')}
        disabled={!canAddPhoto || mediaUploading}
      />
      <ToolbarButton
        icon={Music}
        label="Audio"
        onClick={() => onMediaUpload('audio')}
        disabled={!canAddPhoto || mediaUploading}
      />
      <div className="w-px h-5 bg-[rgba(255,255,255,0.08)] mx-1" />
      <ToolbarButton
        icon={BarChart3}
        label="Sondage"
        onClick={onTogglePoll}
        disabled={postType !== 'poll' && hasLink}
        active={showPoll}
      />
      <ToolbarButton
        icon={Link}
        label="Lien"
        onClick={onToggleLink}
        disabled={postType === 'poll'}
        active={showLink}
      />
      <ToolbarButton
        icon={MapPin}
        label="Lieu"
        onClick={onToggleLocation}
        active={showLocation}
      />
      <div className="w-px h-5 bg-[rgba(255,255,255,0.08)] mx-1" />
      <ToolbarButton icon={Smile} label="Emoji" onClick={onToggleEmoji} />
      <ToolbarButton
        icon={Hash}
        label="Tags/Domaines"
        onClick={onToggleTagsDomain}
        active={showTagsDomain}
      />
      <ToolbarButton
        icon={Calendar}
        label="Planifier"
        onClick={onToggleSchedule}
        active={showSchedule}
      />
    </div>
  )
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  active,
}: {
  icon: typeof Image
  label: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={`p-1.5 rounded-md transition-colors ${
        active
          ? 'bg-accent-red/10 text-accent-red'
          : disabled
            ? 'text-text-secondary/30 cursor-not-allowed'
            : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.06)]'
      }`}
    >
      <Icon size={16} />
    </button>
  )
}

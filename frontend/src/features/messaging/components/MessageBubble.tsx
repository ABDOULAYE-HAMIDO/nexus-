import { clsx } from 'clsx'
import { Message } from '../types'
import { messagingService } from '../services/messagingService'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { Check, CheckCheck, Frown, HandHeart, Heart, Laugh, MapPinned, Paperclip, Sparkles, ThumbsUp, type LucideIcon } from 'lucide-react'

const REACTION_OPTIONS = [
  { value: '👍', icon: ThumbsUp, label: 'Pouce' },
  { value: '❤️', icon: Heart, label: 'Cœur' },
  { value: '😂', icon: Laugh, label: 'Rire' },
  { value: '😮', icon: Sparkles, label: 'Surprise' },
  { value: '😢', icon: Frown, label: 'Tristesse' },
  { value: '🙏', icon: HandHeart, label: 'Merci' },
]

const REACTION_ICON_MAP = Object.fromEntries(
  REACTION_OPTIONS.map((reaction) => [reaction.value, reaction.icon])
) as Record<string, LucideIcon>

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
  isGrouped?: boolean
}

export function MessageBubble({ message, isOwn, isGrouped }: MessageBubbleProps) {
  const queryClient = useQueryClient()
  const userId = useAuthStore((s) => s.user?.id)
  const isSystem = message.message_type === 'system'

  const handleReact = async (reaction: string) => {
    try {
      await messagingService.reactToMessage(message.conversation, message.id, reaction)
      queryClient.invalidateQueries({ queryKey: ['messages', message.conversation] })
    } catch (error) {
      void error
    }
  }

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <span className="text-xs text-text-secondary italic px-3 py-1">{message.content}</span>
      </div>
    )
  }

  const renderMedia = () => {
    switch (message.message_type) {
      case 'image':
        return (
          <img
            src={message.metadata?.url as string || message.content}
            alt=""
            className="max-w-full rounded-lg max-h-64 object-cover cursor-pointer"
            onClick={() => window.open(message.metadata?.url as string || message.content, '_blank')}
          />
        )
      case 'video':
        return (
          <video controls className="max-w-full rounded-lg max-h-64" src={message.metadata?.url as string || message.content}>
            Votre navigateur ne supporte pas la vidéo.
          </video>
        )
      case 'audio':
        return (
          <audio controls className="max-w-full" src={message.metadata?.url as string || message.content}>
            Votre navigateur ne supporte pas l'audio.
          </audio>
        )
      case 'file': {
        const fileName = message.metadata?.filename as string || message.content
        return (
          <a
            href={message.metadata?.url as string}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 bg-primary-dark rounded-lg text-sm text-accent-blue hover:underline"
          >
            <Paperclip size={16} />
            {fileName}
          </a>
        )
      }
      case 'gif':
        return (
          <img
            src={message.metadata?.url as string || message.content}
            alt="GIF"
            className="max-w-full rounded-lg max-h-64"
          />
        )
      case 'location':
        return (
          <div className="flex items-center gap-2 text-sm text-text-secondary italic">
            <MapPinned size={16} />
            {message.content}
          </div>
        )
      default:
        return null
    }
  }

  const reactions = message.reactions || []
  const getReactionIcon = (reaction: string): LucideIcon => REACTION_ICON_MAP[reaction] || Sparkles

  return (
    <div className={clsx('flex flex-col', isOwn ? 'items-end' : 'items-start')}>
      {!isOwn && !isGrouped && message.sender && (
        <span className="text-[11px] text-text-secondary mb-0.5 px-1">
          {message.sender.display_name || message.sender.username}
        </span>
      )}
      <div className="relative group">
        <div className={clsx(
          'max-w-[70%] px-4 py-2 rounded-2xl',
          isOwn
            ? 'bg-accent-red text-white rounded-br-md'
            : 'bg-primary-dark text-text-primary rounded-bl-md'
        )}>
          {message.reply_to && (
            <div className="text-xs opacity-70 border-l-2 pl-2 mb-1 italic truncate">
              En réponse à un message
            </div>
          )}
          {renderMedia()}
          {message.message_type === 'text' || (message.content && !['image', 'video', 'audio', 'gif'].includes(message.message_type)) ? (
            <p className={clsx('text-sm leading-relaxed', message.message_type !== 'text' && 'mt-1')}>{message.content}</p>
          ) : null}
          <div className={clsx('flex items-center gap-2 mt-1', isOwn ? 'justify-end' : 'justify-start')}>
            <span className="text-xs opacity-70">
              {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {isOwn && (
              <span className={clsx('inline-flex items-center', message.is_read ? 'text-blue-400' : 'opacity-70')}>
                {message.is_read ? <CheckCheck size={12} /> : <Check size={12} />}
              </span>
            )}
          </div>
        </div>

        {/* Reactions display */}
        {reactions.length > 0 && (
          <div className={clsx(
            'flex items-center gap-0.5 -mt-1',
            isOwn ? 'justify-end mr-2' : 'justify-start ml-2'
          )}>
            {reactions.map((reaction) => {
              const Icon = getReactionIcon(reaction.reaction)
              return (
                <span
                  key={`${reaction.user_id}-${reaction.reaction}`}
                  className="inline-flex items-center justify-center rounded-full bg-secondary-dark px-1.5 py-0.5 border border-[rgba(255,255,255,0.08)] text-[11px] cursor-default"
                  title={reaction.username}
                >
                  <Icon size={14} />
                </span>
              )
            })}
          </div>
        )}

        {/* Reaction picker on hover */}
        <div className={clsx(
          'absolute top-0 hidden group-hover:flex items-center gap-0.5',
          isOwn ? 'left-0 -translate-x-full -ml-2' : 'right-0 translate-x-full -mr-2'
        )}>
          <div className="flex items-center gap-0.5 bg-secondary-dark rounded-full px-1 py-0.5 border border-[rgba(255,255,255,0.08)] shadow-lg">
            {REACTION_OPTIONS.map((reaction) => {
              const Icon = reaction.icon
              return (
                <button
                  key={reaction.value}
                  onClick={() => handleReact(reaction.value)}
                  aria-label={reaction.label}
                  className={clsx(
                    'inline-flex items-center justify-center p-1 hover:scale-125 transition-transform',
                    reactions.some((r) => r.reaction === reaction.value && r.user_id === userId) ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                  )}
                >
                  <Icon size={16} />
                </button>
              )
            })}
          </div>
        </div>
      </div>
      {message.edited_at && (
        <span className="text-[10px] text-text-secondary mt-0.5">modifié</span>
      )}
    </div>
  )
}

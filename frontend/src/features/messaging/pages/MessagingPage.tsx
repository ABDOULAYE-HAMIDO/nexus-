import { useState } from 'react'
import { Phone, Video, Info, MoreHorizontal } from 'lucide-react'
import { ConversationList } from '../components/ConversationList'
import { MessageThread } from '../components/MessageThread'
import { MessageInput } from '../components/MessageInput'
import { NewConversationModal } from '../components/NewConversationModal'
import { useConversations, useMessages } from '../hooks/useConversations'
import { useChatWebSocket } from '../hooks/useChatWebSocket'
import { useMessagingStore } from '../store/messagingStore'
import { Conversation, SendMessagePayload } from '../types'
import { Avatar } from '@/components/shared/Avatar'

export default function MessagingPage() {
  const { activeConversation, setActiveConversation, messages } = useMessagingStore()
  const { data: conversations, isLoading: loadingConversations } = useConversations()
  const [showNewConv, setShowNewConv] = useState(false)
  useMessages(activeConversation?.id || null)

  const { sendMessage: wsSend, sendTyping, sendMarkRead, typingUsers } = useChatWebSocket(activeConversation?.id || null)

  const handleSelectConversation = (conv: Conversation) => {
    setActiveConversation(conv)
  }

  const handleSend = (payload: string | SendMessagePayload) => {
    if (!activeConversation) return
    if (typeof payload === 'string') {
      wsSend({ content: payload })
    } else {
      wsSend(payload)
    }
  }

  const handleEnterConversation = () => {
    if (activeConversation) {
      sendMarkRead()
    }
  }

  const handleTyping = (isTyping: boolean) => {
    sendTyping(isTyping)
  }

  const otherName = activeConversation
    ? activeConversation.conversation_type === 'group'
      ? activeConversation.name || 'Groupe'
      : activeConversation.participants[0]?.display_name || activeConversation.participants[0]?.username || 'Inconnu'
    : null
  const otherAvatar = activeConversation
    ? activeConversation.conversation_type === 'group'
      ? activeConversation.avatar
      : activeConversation.participants[0]?.avatar_url
    : null
  const otherOnline = activeConversation?.conversation_type === 'direct'
    ? activeConversation.participants[0]?.is_online
    : undefined

  const typingText = typingUsers.length > 0
    ? `${typingUsers.map((u) => u.username).join(', ')} ${typingUsers.length > 1 ? 'écrivent' : 'écrit'}`
    : null

  return (
    <div className="flex h-[calc(100vh-4rem)]" onFocus={handleEnterConversation} onClick={handleEnterConversation}>
      <div className="w-[280px] border-r border-[rgba(255,255,255,0.08)] shrink-0">
        <ConversationList
          conversations={conversations || []}
          activeId={activeConversation?.id || null}
          onSelect={handleSelectConversation}
          loading={loadingConversations}
          onNewConversation={() => setShowNewConv(true)}
        />
      </div>
      <div className="flex-1 flex flex-col">
        {activeConversation ? (
          <>
            <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(255,255,255,0.08)] shrink-0 bg-secondary-dark">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={otherAvatar} username={otherName || undefined} size="md" status={activeConversation.conversation_type === 'direct' ? (otherOnline ? 'online' : undefined) : undefined} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{otherName}</p>
                  <p className="text-xs text-text-secondary">
                    {activeConversation.conversation_type === 'direct'
                      ? (otherOnline ? 'En ligne' : 'Hors ligne')
                      : `${activeConversation.participants.length} participants`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Appel audio">
                  <Phone size={16} />
                </button>
                <button className="p-2 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Appel vidéo">
                  <Video size={16} />
                </button>
                <button className="p-2 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Informations">
                  <Info size={16} />
                </button>
                <button className="p-2 text-text-secondary hover:text-text-primary rounded-md hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Menu">
                  <MoreHorizontal size={16} />
                </button>
              </div>
            </div>

            <MessageThread messages={messages} />
            {typingText && (
              <div className="px-4 pb-1">
                <span className="text-xs text-text-secondary italic">
                  {typingText}<span className="animate-pulse">...</span>
                </span>
              </div>
            )}
            <MessageInput onSend={handleSend} onTyping={handleTyping} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-secondary">
            Sélectionnez une conversation
          </div>
        )}
      </div>
      {showNewConv && <NewConversationModal onClose={() => setShowNewConv(false)} />}
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useLiveStream, useStartLive, useEndLive } from '../hooks/useLive'
import { useAuthStore } from '@/store/authStore'
import { Radio, Eye, Clock, AlertTriangle, Hand, Monitor, Play, Square } from 'lucide-react'
import LiveChat from '../components/LiveChat'
import { LiveChatMessage } from '../types'
import { WS_BASE_URL } from '@/utils/constants'

export default function LiveStreamView() {
  const { id } = useParams<{ id: string }>()
  const streamId = Number(id)
  const { data: stream, isLoading } = useLiveStream(streamId)
  const user = useAuthStore((s) => s.user)
  const startLive = useStartLive()
  const endLive = useEndLive()
  const [messages, setMessages] = useState<LiveChatMessage[]>([])
  const [viewerCount, setViewerCount] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    if (!streamId) return
    const ws = new WebSocket(`${WS_BASE_URL}/ws/live/${streamId}/chat/`)
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)
        if (data.type === 'viewer_count') {
          setViewerCount(data.viewer_count)
        } else if (data.type === 'chat_message') {
          setMessages((prev) => [...prev, {
            id: data.id || crypto.randomUUID(),
            user: data.user_id,
            username: data.username,
            avatar: data.avatar_url,
            content: data.content,
            timestamp: data.timestamp || new Date().toISOString(),
            is_moderator: data.is_moderator,
          }])
        }
      } catch (error) {
        void error
      }
    }
    wsRef.current = ws
    return () => ws.close()
  }, [streamId])

  useEffect(() => {
    if (stream) setViewerCount(stream.viewer_count)
  }, [stream])

  const handleSend = (content: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'chat_message', content }))
    }
  }

  const handleReaction = (type: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'reaction', reaction_type: type }))
    }
  }

  const handleRaiseHand = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'raise_hand' }))
    }
  }

  const handleScreenShare = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true })
      if (videoRef.current) videoRef.current.srcObject = screenStream
    } catch (error) {
      void error
    }
  }

  const isStreamer = user?.id === stream?.streamer

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!stream) {
    return (
      <div className="text-center py-12">
        <AlertTriangle size={48} className="mx-auto text-text-secondary mb-4" />
        <p className="text-text-secondary">Live introuvable</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col xl:flex-row gap-4 max-w-6xl mx-auto p-4">
      <div className="flex-1 min-w-0">
        <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
          {stream.status === 'live' && (
            <span className="absolute top-3 left-3 z-10 px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
              EN DIRECT
            </span>
          )}
          {stream.replay_url ? (
            <video
              ref={videoRef}
              src={stream.replay_url}
              controls
              className="w-full h-full object-contain"
              poster=""
            />
          ) : stream.status === 'live' ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent-red/20 to-accent-blue/10">
              <Radio size={48} className="text-white/50" />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary-dark">
              <p className="text-text-secondary">Stream hors ligne</p>
            </div>
          )}

          {/* Overlay info */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs text-white/80 bg-black/50 px-2 py-0.5 rounded">
                <Eye size={12} /> {viewerCount}
              </span>
              {stream.started_at && (
                <span className="flex items-center gap-1 text-xs text-white/80 bg-black/50 px-2 py-0.5 rounded">
                  <Clock size={12} /> {new Date(stream.started_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Stream info */}
        <div className="mt-3 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-display font-bold text-text-primary">{stream.title}</h1>
            {stream.description && (
              <p className="text-sm text-text-secondary mt-1">{stream.description}</p>
            )}
          </div>
          {isStreamer && (
            <div className="flex gap-2 shrink-0">
              {stream.status === 'pending' && (
                <button onClick={() => startLive.mutate(streamId)} className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors">
                  <Play size={14} /> Démarrer
                </button>
              )}
              {stream.status === 'live' && (
                <button onClick={() => endLive.mutate(streamId)} className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors">
                  <Square size={14} /> Terminer
                </button>
              )}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-3">
          <button onClick={handleRaiseHand} className="flex items-center gap-1 px-3 py-1.5 bg-[rgba(255,255,255,0.08)] text-text-secondary hover:text-text-primary rounded-lg text-xs transition-colors">
            <Hand size={14} /> Lever la main
          </button>
          {isStreamer && stream.status === 'live' && (
            <button onClick={handleScreenShare} className="flex items-center gap-1 px-3 py-1.5 bg-[rgba(255,255,255,0.08)] text-text-secondary hover:text-text-primary rounded-lg text-xs transition-colors">
              <Monitor size={14} /> Partager écran
            </button>
          )}
        </div>
      </div>

      {/* Chat */}
      <div className="w-full xl:w-[320px] shrink-0 h-[500px] xl:h-auto">
        <LiveChat
          streamId={streamId}
          messages={messages}
          onSend={handleSend}
          onReaction={handleReaction}
        />
      </div>
    </div>
  )
}

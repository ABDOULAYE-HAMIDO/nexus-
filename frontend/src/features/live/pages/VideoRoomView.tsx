import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useRoom, useJoinRoom, useLeaveRoom, useEndRoom } from '../hooks/useLive'
import { ArrowLeft, Phone, PhoneOff, Video, VideoOff, Mic, MicOff, Square } from 'lucide-react'
import { WS_BASE_URL } from '@/utils/constants'
import { useAuthStore } from '@/store/authStore'

export default function VideoRoomView() {
  const { id } = useParams<{ id: string }>()
  const roomId = Number(id)
  const { data: room, isLoading } = useRoom(roomId)
  const joinRoom = useJoinRoom()
  const leaveRoom = useLeaveRoom()
  const endRoom = useEndRoom()
  const user = useAuthStore((state) => state.user)

  const [joined, setJoined] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [videoEnabled, setVideoEnabled] = useState(true)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)

  useEffect(() => {
    if (!roomId || !joined) return
    const ws = new WebSocket(`${WS_BASE_URL}/ws/room/${roomId}/signal/`)
    wsRef.current = ws

    const pc = new RTCPeerConnection()
    pcRef.current = pc

    if (localStream) {
      localStream.getTracks().forEach((track) => pc.addTrack(track, localStream))
    }

    pc.onicecandidate = (e) => {
      if (e.candidate && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'ice-candidate', data: e.candidate.toJSON() }))
      }
    }

    pc.ontrack = (e) => {
      const el = document.createElement('video')
      el.srcObject = e.streams[0]
      el.autoplay = true
      el.playsInline = true
      el.className = 'w-full h-full object-cover rounded-lg'
      document.getElementById('remote-videos')?.appendChild(el)
    }

    ws.onmessage = async (e) => {
      const data = JSON.parse(e.data)
      if (data.type === 'offer' && pc.signalingState !== 'stable') {
        await pc.setRemoteDescription(new RTCSessionDescription(data.data))
        const answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)
        ws.send(JSON.stringify({ type: 'answer', data: pc.localDescription?.toJSON(), target: data.sender }))
      } else if (data.type === 'answer' && pc.signalingState === 'have-local-offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(data.data))
      } else if (data.type === 'ice-candidate') {
        await pc.addIceCandidate(new RTCIceCandidate(data.data))
      }
    }

    return () => {
      ws.close()
      pc.close()
    }
  }, [roomId, joined, localStream])

  const handleJoin = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      setLocalStream(stream)
      if (localVideoRef.current) localVideoRef.current.srcObject = stream
      await joinRoom.mutateAsync(roomId)
      setJoined(true)
    } catch (error) {
      void error
    }
  }

  const handleLeave = async () => {
    localStream?.getTracks().forEach((t) => t.stop())
    setLocalStream(null)
    setJoined(false)
    await leaveRoom.mutateAsync(roomId)
  }

  const handleEnd = async () => {
    await endRoom.mutateAsync(roomId)
    handleLeave()
  }

  const toggleAudio = useCallback(() => {
    localStream?.getAudioTracks().forEach((t) => { t.enabled = !t.enabled })
    setAudioEnabled((p) => !p)
  }, [localStream])

  const toggleVideo = useCallback(() => {
    localStream?.getVideoTracks().forEach((t) => { t.enabled = !t.enabled })
    setVideoEnabled((p) => !p)
  }, [localStream])

  const isHost = user?.id === room?.host

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!room) {
    return (
      <div className="text-center py-12 text-text-secondary">
        Salon introuvable
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <Link to="/live" className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors">
        <ArrowLeft size={16} /> Retour
      </Link>

      <div className="bg-secondary-dark rounded-xl overflow-hidden border border-[rgba(255,255,255,0.08)]">
        <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between">
          <div>
            <h1 className="text-lg font-display font-bold text-text-primary">{room.name}</h1>
            <p className="text-xs text-text-secondary">Hôte : {room.host_username}</p>
            {room.description && <p className="text-xs text-text-secondary mt-1">{room.description}</p>}
            {room.scheduled_at && (
              <p className="text-xs text-text-secondary mt-1">
                Planifié le {new Date(room.scheduled_at).toLocaleString('fr-FR')}
              </p>
            )}
            <p className="text-xs text-text-secondary mt-0.5">
              {room.participant_count}/{room.max_participants || '∞'} participants
            </p>
          </div>
          {room.status !== 'ended' && !joined && (
            <button onClick={handleJoin} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
              <Phone size={16} /> Rejoindre
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2">
          <div className="aspect-video bg-black rounded-lg flex items-center justify-center relative">
            {joined ? (
              <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover rounded-lg" />
            ) : (
              <div className="w-full h-full bg-primary-dark rounded-lg flex items-center justify-center">
                <Video size={32} className="text-text-secondary" />
              </div>
            )}
          </div>
          <div id="remote-videos" className="aspect-video bg-black rounded-lg flex items-center justify-center">
            <p className="text-text-secondary text-sm">En attente de participants...</p>
          </div>
        </div>

        {joined && (
          <div className="flex items-center justify-center gap-3 p-4 border-t border-[rgba(255,255,255,0.08)]">
            <button aria-label={audioEnabled ? 'Désactiver le micro' : 'Activer le micro'} onClick={toggleAudio} className={`p-3 rounded-full transition-colors ${audioEnabled ? 'bg-[rgba(255,255,255,0.1)] text-text-primary hover:bg-[rgba(255,255,255,0.15)]' : 'bg-red-600 text-white'}`}>
              {audioEnabled ? <Mic size={18} /> : <MicOff size={18} />}
            </button>
            <button aria-label="Quitter le salon" onClick={handleLeave} className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors">
              <PhoneOff size={18} />
            </button>
            {isHost && (
              <button aria-label="Terminer le salon" onClick={handleEnd} className="p-3 rounded-full bg-amber-600 text-white hover:bg-amber-700 transition-colors">
                <Square size={18} />
              </button>
            )}
            <button aria-label={videoEnabled ? 'Désactiver la caméra' : 'Activer la caméra'} onClick={toggleVideo} className={`p-3 rounded-full transition-colors ${videoEnabled ? 'bg-[rgba(255,255,255,0.1)] text-text-primary hover:bg-[rgba(255,255,255,0.15)]' : 'bg-red-600 text-white'}`}>
              {videoEnabled ? <Video size={18} /> : <VideoOff size={18} />}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

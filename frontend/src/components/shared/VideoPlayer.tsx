import React, { useRef, useState, useEffect, useCallback } from 'react'
import Hls from 'hls.js'
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react'
import { clsx } from 'clsx'

interface VideoPlayerProps {
  src: string
  poster?: string
  subtitlesUrl?: string
  autoplayOnScroll?: boolean
  aspectRatio?: '16/9' | '4/3' | '1/1'
  className?: string
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  poster,
  subtitlesUrl,
  autoplayOnScroll = true,
  aspectRatio = '16/9',
  className,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const hlsRef = useRef<Hls | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [volume, setVolume] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [showRateMenu, setShowRateMenu] = useState(false)
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (src.includes('.m3u8') && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: false })
      hls.loadSource(src)
      hls.attachMedia(video)
      hlsRef.current = hls
      return () => { hls.destroy(); hlsRef.current = null }
    } else {
      video.src = src
    }
  }, [src])

  useEffect(() => {
    if (!autoplayOnScroll || !containerRef.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = videoRef.current
          if (!video) return
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            video.play().then(() => setIsPlaying(true)).catch(() => {})
          } else {
            video.pause(); setIsPlaying(false)
          }
        })
      },
      { threshold: 0.5 }
    )
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [autoplayOnScroll])

  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (isPlaying) { video.pause(); setIsPlaying(false) }
    else { video.play().then(() => setIsPlaying(true)).catch(() => {}) }
  }, [isPlaying])

  const toggleMute = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = !isMuted
    setIsMuted(!isMuted)
  }, [isMuted])

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const newVolume = parseFloat(e.target.value)
    video.volume = newVolume; setVolume(newVolume); setIsMuted(newVolume === 0)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const newTime = parseFloat(e.target.value)
    video.currentTime = newTime; setCurrentTime(newTime)
  }

  const handlePlaybackRate = (rate: number) => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = rate; setPlaybackRate(rate); setShowRateMenu(false)
  }

  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    if (!document.fullscreenElement) { container.requestFullscreen(); setIsFullscreen(true) }
    else { document.exitFullscreen(); setIsFullscreen(false) }
  }, [])

  const formatTime = (seconds: number): string => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = Math.floor(seconds % 60)
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const resetControlsTimeout = () => {
    setShowControls(true)
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000)
  }

  return (
    <div ref={containerRef} className={clsx('relative bg-black rounded-lg overflow-hidden group', className)} style={{ aspectRatio }} onMouseMove={resetControlsTimeout} onMouseLeave={() => setShowControls(false)}>
      <video ref={videoRef} className="w-full h-full object-contain" poster={poster} muted={isMuted} playsInline onClick={togglePlay} onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)} onDurationChange={() => setDuration(videoRef.current?.duration || 0)} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} preload="metadata">
        {subtitlesUrl && <track kind="subtitles" src={subtitlesUrl} label="Français" srcLang="fr" default />}
      </video>
      <div className={clsx('absolute inset-0 flex flex-col justify-end', 'bg-gradient-to-t from-black/80 via-transparent to-transparent', 'transition-opacity duration-300', showControls || !isPlaying ? 'opacity-100' : 'opacity-0')}>
        <div className="px-4 pb-1">
          <input type="range" min={0} max={duration || 100} value={currentTime} onChange={handleSeek} className="w-full h-1 accent-accent-red cursor-pointer" />
        </div>
        <div className="flex items-center gap-3 px-4 pb-3">
          <button onClick={togglePlay} className="text-white hover:text-accent-red transition-colors" aria-label={isPlaying ? 'Pause' : 'Lecture'}>{isPlaying ? <Pause size={20} /> : <Play size={20} />}</button>
          <button onClick={toggleMute} className="text-white hover:text-accent-red transition-colors" aria-label={isMuted ? 'Activer le son' : 'Couper le son'}>{isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
          <input type="range" min={0} max={1} step={0.1} value={isMuted ? 0 : volume} onChange={handleVolumeChange} className="w-20 h-1 accent-accent-red cursor-pointer" />
          <span className="text-white text-sm ml-1">{formatTime(currentTime)} / {formatTime(duration)}</span>
          <div className="flex-1" />
          <div className="relative">
            <button onClick={() => setShowRateMenu(!showRateMenu)} className="text-white text-sm hover:text-accent-red transition-colors" aria-label="Vitesse de lecture">{playbackRate}x</button>
            {showRateMenu && (
              <div className="absolute bottom-8 right-0 bg-secondary-dark border border-[rgba(255,255,255,0.1)] rounded-md overflow-hidden">
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <button key={rate} onClick={() => handlePlaybackRate(rate)} className={clsx('block w-full px-4 py-2 text-sm text-left hover:bg-[rgba(255,255,255,0.1)]', playbackRate === rate ? 'text-accent-red font-bold' : 'text-text-primary')}>{rate}x</button>
                ))}
              </div>
            )}
          </div>
          <button onClick={toggleFullscreen} className="text-white hover:text-accent-red transition-colors" aria-label="Plein écran">{isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}</button>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState, useRef, useEffect } from 'react'
import { Play, Pause, Volume2, Loader2 } from 'lucide-react'

interface AudioPlayerProps {
  audioUrl: string | null
  isLoading: boolean
  label?: string
  autoPlay?: boolean
}

export default function AudioPlayer({
  audioUrl,
  isLoading,
  label = 'SoundScout narration',
  autoPlay = true,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    if (!audioUrl) return
    const audio = audioRef.current
    if (!audio) return

    audio.src = audioUrl
    audio.load()

    if (autoPlay) {
      audio.play().catch(console.error)
    }
  }, [audioUrl, autoPlay])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onEnded = () => { setIsPlaying(false); setProgress(0) }
    const onTimeUpdate = () => setProgress(audio.currentTime)
    const onLoadedMetadata = () => setDuration(audio.duration)

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)

    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
    }
  }, [])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    isPlaying ? audio.pause() : audio.play()
  }

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

  if (!isLoading && !audioUrl) return null

  return (
    <div className="flex items-center gap-3 bg-white border border-brand-100 rounded-2xl px-4 py-3 shadow-sm w-full max-w-md">
      <audio ref={audioRef} preload="auto" />

      <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
        <Volume2 className="w-4 h-4 text-brand-600" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-brand-700 font-medium truncate">{label}</p>
        {duration > 0 && (
          <div className="mt-1 flex items-center gap-2">
            <div
              className="flex-1 h-1 bg-gray-100 rounded-full cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const ratio = (e.clientX - rect.left) / rect.width
                if (audioRef.current) audioRef.current.currentTime = ratio * duration
              }}
            >
              <div
                className="h-full bg-brand-500 rounded-full transition-all"
                style={{ width: `${(progress / duration) * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-400 tabular-nums flex-shrink-0">
              {formatTime(progress)} / {formatTime(duration)}
            </span>
          </div>
        )}
      </div>

      <button
        onClick={togglePlay}
        disabled={isLoading || !audioUrl}
        className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 text-white animate-spin" />
        ) : isPlaying ? (
          <Pause className="w-4 h-4 text-white" />
        ) : (
          <Play className="w-4 h-4 text-white ml-0.5" />
        )}
      </button>
    </div>
  )
}

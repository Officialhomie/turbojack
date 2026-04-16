'use client'

import { useState, useRef, useCallback } from 'react'
import { Mic, MicOff, Loader2 } from 'lucide-react'
import clsx from 'clsx'

interface VoiceRecorderProps {
  onResult: (query: string, audioBlob?: Blob) => void
  isLoading: boolean
}

type RecorderState = 'idle' | 'recording' | 'processing'

export default function VoiceRecorder({ onResult, isLoading }: VoiceRecorderProps) {
  const [state, setState] = useState<RecorderState>('idle')
  const [textInput, setTextInput] = useState('')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach((t) => t.stop())
        setState('processing')
        onResult('', blob)
      }

      mediaRecorder.start()
      setState('recording')
    } catch (err) {
      console.error('Microphone access denied:', err)
      alert('Please allow microphone access to use voice search.')
    }
  }, [onResult])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
  }, [])

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (textInput.trim()) {
      onResult(textInput.trim())
      setTextInput('')
    }
  }

  const isRecording = state === 'recording'
  const isProcessing = state === 'processing' || isLoading

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Voice button */}
      <div className="relative flex items-center justify-center">
        {isRecording && (
          <>
            <span className="absolute inline-flex h-24 w-24 rounded-full bg-red-400 opacity-30 animate-ping" />
            <span className="absolute inline-flex h-20 w-20 rounded-full bg-red-400 opacity-20 animate-ping [animation-delay:0.3s]" />
          </>
        )}
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={clsx(
            'relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg',
            isRecording
              ? 'bg-red-500 hover:bg-red-600 scale-110'
              : isProcessing
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-brand-600 hover:bg-brand-700 hover:scale-105 active:scale-95'
          )}
          aria-label={isRecording ? 'Stop recording' : 'Start voice search'}
        >
          {isProcessing ? (
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          ) : isRecording ? (
            <MicOff className="w-8 h-8 text-white" />
          ) : (
            <Mic className="w-8 h-8 text-white" />
          )}
        </button>
      </div>

      <p className="text-sm text-gray-500">
        {isRecording
          ? 'Listening… tap again to stop'
          : isProcessing
          ? 'Processing your question…'
          : 'Tap to speak your search'}
      </p>

      {/* Divider */}
      <div className="flex items-center w-full max-w-md gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400 uppercase tracking-wide">or type</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Text input */}
      <form onSubmit={handleTextSubmit} className="flex gap-2 w-full max-w-md">
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="e.g. "best advice about sleep and sunlight""
          disabled={isProcessing || isRecording}
          className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50 text-sm"
        />
        <button
          type="submit"
          disabled={!textInput.trim() || isProcessing || isRecording}
          className="px-5 py-3 bg-brand-600 text-white rounded-xl font-medium text-sm hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Search
        </button>
      </form>
    </div>
  )
}

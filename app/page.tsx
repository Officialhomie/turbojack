'use client'

import { useState, useCallback } from 'react'
import { Headphones, Database, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import VoiceRecorder from '@/components/VoiceRecorder'
import SearchResults from '@/components/SearchResults'
import AudioPlayer from '@/components/AudioPlayer'
import type { SearchResult } from '@/lib/turbopuffer'

type AppState = 'idle' | 'searching' | 'narrating' | 'done' | 'error'
type IndexState = 'idle' | 'indexing' | 'done' | 'error'

export default function Home() {
  const [appState, setAppState] = useState<AppState>('idle')
  const [indexState, setIndexState] = useState<IndexState>('idle')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [narrationUrl, setNarrationUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  // ── Index sample data into turbopuffer ────────────────────────────────────
  const handleSeedIndex = async () => {
    setIndexState('indexing')
    try {
      const res = await fetch('/api/index-podcasts', { method: 'POST' })
      if (!res.ok) throw new Error(await res.text())
      setIndexState('done')
    } catch (err) {
      console.error(err)
      setIndexState('error')
    }
  }

  // ── Main search flow ───────────────────────────────────────────────────────
  const handleSearch = useCallback(async (textQuery: string, audioBlob?: Blob) => {
    setAppState('searching')
    setResults([])
    setNarrationUrl(null)
    setErrorMsg('')

    try {
      // 1. Search turbopuffer (with transcription if audio)
      let searchRes: Response
      if (audioBlob) {
        const form = new FormData()
        form.append('audio', audioBlob, 'recording.webm')
        searchRes = await fetch('/api/search', { method: 'POST', body: form })
      } else {
        searchRes = await fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: textQuery }),
        })
      }

      if (!searchRes.ok) throw new Error('Search request failed')
      const { query: resolvedQuery, results: clips } = await searchRes.json()

      setQuery(resolvedQuery)
      setResults(clips)
      setAppState('narrating')

      // 2. Generate ElevenLabs narration
      const narrateRes = await fetch('/api/narrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: resolvedQuery, results: clips }),
      })

      if (!narrateRes.ok) throw new Error('Narration request failed')

      const audioBuffer = await narrateRes.arrayBuffer()
      const blob = new Blob([audioBuffer], { type: 'audio/mpeg' })
      const url = URL.createObjectURL(blob)
      setNarrationUrl(url)
      setAppState('done')
    } catch (err) {
      console.error(err)
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.')
      setAppState('error')
    }
  }, [])

  const isLoading = appState === 'searching' || appState === 'narrating'

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-12 gap-10">

      {/* Header */}
      <header className="flex flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center shadow">
            <Headphones className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">SoundScout</h1>
        </div>
        <p className="text-gray-500 text-base max-w-sm">
          Ask a question by voice — find the exact podcast moment you're thinking of.
        </p>
        <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
          <span className="px-2 py-0.5 bg-sky-50 text-sky-600 rounded-full font-medium">ElevenLabs</span>
          <span>×</span>
          <span className="px-2 py-0.5 bg-violet-50 text-violet-600 rounded-full font-medium">turbopuffer</span>
        </div>
      </header>

      {/* Seed index panel */}
      <div className="flex flex-col items-center gap-2 w-full max-w-md">
        <div className="w-full bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <Database className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">Seed podcast index</p>
              <p className="text-xs text-gray-400">Loads sample clips into turbopuffer</p>
            </div>
          </div>
          <button
            onClick={handleSeedIndex}
            disabled={indexState === 'indexing' || indexState === 'done'}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 text-white text-xs font-medium rounded-lg hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {indexState === 'indexing' && <Loader2 className="w-3 h-3 animate-spin" />}
            {indexState === 'done' && <CheckCircle2 className="w-3 h-3" />}
            {indexState === 'idle' && 'Seed'}
            {indexState === 'indexing' && 'Indexing…'}
            {indexState === 'done' && 'Seeded!'}
            {indexState === 'error' && 'Retry'}
          </button>
        </div>
        {indexState === 'error' && (
          <p className="text-xs text-red-500">Seeding failed — check your API keys in .env.local</p>
        )}
      </div>

      {/* Voice recorder */}
      <VoiceRecorder onResult={handleSearch} isLoading={isLoading} />

      {/* Status indicators */}
      {appState === 'searching' && (
        <div className="flex items-center gap-2 text-sm text-brand-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          Searching turbopuffer…
        </div>
      )}
      {appState === 'narrating' && (
        <div className="flex items-center gap-2 text-sm text-brand-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          Generating ElevenLabs narration…
        </div>
      )}
      {appState === 'error' && (
        <div className="flex items-center gap-2 text-sm text-red-500">
          <AlertCircle className="w-4 h-4" />
          {errorMsg}
        </div>
      )}

      {/* Narration player */}
      {(appState === 'narrating' || narrationUrl) && (
        <AudioPlayer
          audioUrl={narrationUrl}
          isLoading={appState === 'narrating'}
          label="SoundScout is reading your results"
          autoPlay
        />
      )}

      {/* Results */}
      {results.length > 0 && (
        <SearchResults results={results} query={query} />
      )}

      {/* Empty state after search */}
      {appState === 'done' && results.length === 0 && (
        <div className="text-center text-gray-400 text-sm">
          No clips found. Try a different question or seed the index first.
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto pt-8 text-xs text-gray-300 text-center">
        Built for ElevenHacks Hack #4 · turbopuffer + ElevenLabs
      </footer>
    </main>
  )
}

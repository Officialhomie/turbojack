'use client'

import { Clock, Radio, User } from 'lucide-react'
import type { SearchResult } from '@/lib/turbopuffer'

interface SearchResultsProps {
  results: SearchResult[]
  query: string
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

function RelevanceBadge({ score }: { score: number }) {
  // cosine_distance: lower = more similar. Convert to 0-100% match.
  const match = Math.round((1 - score) * 100)
  const color =
    match >= 80 ? 'bg-green-100 text-green-700' :
    match >= 60 ? 'bg-yellow-100 text-yellow-700' :
    'bg-gray-100 text-gray-500'

  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>
      {match}% match
    </span>
  )
}

function ClipCard({ result, index }: { result: SearchResult; index: number }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-brand-600 bg-brand-50 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
            {index + 1}
          </span>
          <p className="text-sm font-semibold text-gray-800 truncate">{result.podcastName}</p>
        </div>
        <RelevanceBadge score={result.score} />
      </div>

      <p className="text-xs text-gray-500 mb-3 truncate flex items-center gap-1">
        <Radio className="w-3 h-3 flex-shrink-0" />
        {result.episodeTitle}
      </p>

      {result.speaker && (
        <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
          <User className="w-3 h-3" />
          {result.speaker}
        </p>
      )}

      <blockquote className="text-sm text-gray-700 italic border-l-2 border-brand-300 pl-3 leading-relaxed">
        "{result.transcript.length > 220
          ? result.transcript.slice(0, 220) + '…'
          : result.transcript}"
      </blockquote>

      <div className="flex items-center gap-1 mt-3 text-xs text-gray-400">
        <Clock className="w-3 h-3" />
        <span>{formatTime(result.startTime)} – {formatTime(result.endTime)}</span>
        {result.publishedAt && (
          <>
            <span className="mx-1">·</span>
            <span>{result.publishedAt}</span>
          </>
        )}
      </div>
    </div>
  )
}

export default function SearchResults({ results, query }: SearchResultsProps) {
  if (results.length === 0) return null

  return (
    <div className="w-full max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-600">
          Found <span className="text-brand-600">{results.length}</span> clips matching{' '}
          <span className="italic">"{query}"</span>
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {results.map((result, i) => (
          <ClipCard key={result.id} result={result} index={i} />
        ))}
      </div>
    </div>
  )
}

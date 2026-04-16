import { ElevenLabsClient } from 'elevenlabs'
import type { SearchResult } from './turbopuffer'

const client = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY! })

// Default voice — "Rachel" is a clear, natural narrator voice
export const NARRATOR_VOICE_ID = '21m00Tcm4TlvDq8ikWAM'

// Build a spoken summary from search results
export function buildNarration(query: string, results: SearchResult[]): string {
  if (results.length === 0) {
    return `I couldn't find any podcast clips matching "${query}". Try rephrasing your question.`
  }

  const top = results[0]
  const others = results.slice(1, 3)

  let script = `Here's what I found for "${query}". `

  script += `The most relevant clip is from ${top.podcastName}, episode "${top.episodeTitle}"`
  if (top.speaker) script += `, featuring ${top.speaker}`
  script += `. They said: "${top.transcript.slice(0, 200)}${top.transcript.length > 200 ? '...' : ''}"`

  if (others.length > 0) {
    script += ` I also found ${others.length} more related clip${others.length > 1 ? 's' : ''}`
    script += ` from ${others.map((r) => r.podcastName).join(' and ')}.`
  }

  return script
}

// Stream narration audio from ElevenLabs TTS
export async function narrateText(text: string): Promise<Buffer> {
  const audioStream = await client.generate({
    voice: NARRATOR_VOICE_ID,
    text,
    model_id: 'eleven_turbo_v2_5',
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  })

  const chunks: Buffer[] = []
  for await (const chunk of audioStream) {
    chunks.push(Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

// Transcribe audio using ElevenLabs speech-to-text
export async function transcribeAudio(audioBuffer: Buffer, mimeType = 'audio/webm'): Promise<string> {
  const blob = new Blob([audioBuffer], { type: mimeType })
  const file = new File([blob], 'recording.webm', { type: mimeType })

  const result = await client.speechToText.convert({
    file,
    model_id: 'scribe_v1',
  })

  return result.text
}

import { NextRequest, NextResponse } from 'next/server'
import { buildNarration, narrateText } from '@/lib/elevenlabs'
import type { SearchResult } from '@/lib/turbopuffer'

export const runtime = 'nodejs'

// POST /api/narrate
// Body: { query: string, results: SearchResult[] }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { query, results } = body as { query: string; results: SearchResult[] }

    if (!query || !Array.isArray(results)) {
      return NextResponse.json({ error: 'query and results are required' }, { status: 400 })
    }

    const narrationText = buildNarration(query, results)
    const audioBuffer = await narrateText(narrationText)

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audioBuffer.length),
        'X-Narration-Text': encodeURIComponent(narrationText),
      },
    })
  } catch (err) {
    console.error('[/api/narrate]', err)
    return NextResponse.json({ error: 'Narration failed' }, { status: 500 })
  }
}

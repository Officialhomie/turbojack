import { NextRequest, NextResponse } from 'next/server'
import { getEmbedding } from '@/lib/embeddings'
import { searchClips } from '@/lib/turbopuffer'
import { transcribeAudio } from '@/lib/elevenlabs'

export const runtime = 'nodejs'

// POST /api/search
// Body: { query: string } OR multipart FormData with audio file
export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') ?? ''

    let queryText: string

    if (contentType.includes('multipart/form-data')) {
      // Voice input path: transcribe audio first
      const form = await req.formData()
      const audioFile = form.get('audio') as File | null

      if (!audioFile) {
        return NextResponse.json({ error: 'No audio file provided' }, { status: 400 })
      }

      const audioBuffer = Buffer.from(await audioFile.arrayBuffer())
      queryText = await transcribeAudio(audioBuffer, audioFile.type || 'audio/webm')
    } else {
      // Text input path
      const body = await req.json()
      queryText = body.query

      if (!queryText || typeof queryText !== 'string') {
        return NextResponse.json({ error: 'query is required' }, { status: 400 })
      }
    }

    // Embed the query and search turbopuffer
    const queryVector = await getEmbedding(queryText)
    const results = await searchClips(queryVector, 5)

    return NextResponse.json({
      query: queryText,
      results,
    })
  } catch (err) {
    console.error('[/api/search]', err)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}

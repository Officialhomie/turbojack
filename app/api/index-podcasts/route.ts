import { NextRequest, NextResponse } from 'next/server'
import { getBatchEmbeddings } from '@/lib/embeddings'
import { indexClips } from '@/lib/turbopuffer'
import { SAMPLE_CLIPS } from '@/lib/sampleData'
import type { PodcastClip } from '@/lib/turbopuffer'

export const runtime = 'nodejs'

// POST /api/index-podcasts
// Optionally pass { clips: PodcastClip[] } in body, otherwise seeds sample data
export async function POST(req: NextRequest) {
  try {
    let clips: PodcastClip[] = SAMPLE_CLIPS

    const contentType = req.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
      const body = await req.json().catch(() => ({}))
      if (Array.isArray(body.clips) && body.clips.length > 0) {
        clips = body.clips
      }
    }

    // Generate embeddings from transcript text
    const texts = clips.map((c) => `${c.podcastName} - ${c.episodeTitle}: ${c.transcript}`)
    const embeddings = await getBatchEmbeddings(texts)

    await indexClips(clips, embeddings)

    return NextResponse.json({
      success: true,
      indexed: clips.length,
      message: `Successfully indexed ${clips.length} podcast clips into turbopuffer.`,
    })
  } catch (err) {
    console.error('[/api/index-podcasts]', err)
    return NextResponse.json({ error: 'Indexing failed' }, { status: 500 })
  }
}

// GET /api/index-podcasts - health check / status
export async function GET() {
  return NextResponse.json({
    status: 'ready',
    sampleClips: SAMPLE_CLIPS.length,
    message: 'POST to this endpoint to seed the turbopuffer index.',
  })
}

import Turbopuffer from '@turbopuffer/turbopuffer'

const tpuf = new Turbopuffer({ apiKey: process.env.TURBOPUFFER_API_KEY! })

export const NAMESPACE = 'soundscout-clips'

export interface PodcastClip {
  id: string
  podcastName: string
  episodeTitle: string
  speaker?: string
  transcript: string
  startTime: number  // seconds
  endTime: number    // seconds
  audioUrl?: string
  publishedAt: string
}

// Upsert a batch of clips with their embeddings into turbopuffer
export async function indexClips(
  clips: PodcastClip[],
  embeddings: number[][]
) {
  const ns = tpuf.namespace(NAMESPACE)

  await ns.upsert({
    vectors: clips.map((clip, i) => ({
      id: clip.id,
      vector: embeddings[i],
      attributes: {
        podcastName:   clip.podcastName,
        episodeTitle:  clip.episodeTitle,
        speaker:       clip.speaker ?? '',
        transcript:    clip.transcript,
        startTime:     clip.startTime,
        endTime:       clip.endTime,
        audioUrl:      clip.audioUrl ?? '',
        publishedAt:   clip.publishedAt,
      },
    })),
    distanceMetric: 'cosine_distance',
  })
}

export interface SearchResult {
  id: string
  score: number
  podcastName: string
  episodeTitle: string
  speaker: string
  transcript: string
  startTime: number
  endTime: number
  audioUrl: string
  publishedAt: string
}

// Query turbopuffer with an embedding vector
export async function searchClips(
  queryVector: number[],
  topK = 5
): Promise<SearchResult[]> {
  const ns = tpuf.namespace(NAMESPACE)

  const results = await ns.query({
    vector: queryVector,
    topK,
    includeVectors: false,
    includeAttributes: [
      'podcastName',
      'episodeTitle',
      'speaker',
      'transcript',
      'startTime',
      'endTime',
      'audioUrl',
      'publishedAt',
    ],
  })

  return results.map((r) => ({
    id:           String(r.id),
    score:        r.dist ?? 0,
    podcastName:  String(r.attributes?.podcastName ?? ''),
    episodeTitle: String(r.attributes?.episodeTitle ?? ''),
    speaker:      String(r.attributes?.speaker ?? ''),
    transcript:   String(r.attributes?.transcript ?? ''),
    startTime:    Number(r.attributes?.startTime ?? 0),
    endTime:      Number(r.attributes?.endTime ?? 0),
    audioUrl:     String(r.attributes?.audioUrl ?? ''),
    publishedAt:  String(r.attributes?.publishedAt ?? ''),
  }))
}

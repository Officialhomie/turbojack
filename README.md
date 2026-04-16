# 🔊 SoundScout

> **Voice-powered podcast search** — ask a question out loud, find the exact moment you're thinking of.

Built for **ElevenHacks Hack #4** · Powered by [ElevenLabs](https://elevenlabs.io) × [turbopuffer](https://turbopuffer.com)

---

## How it works

1. **Speak or type** a question (e.g. *"what did someone say about sleep and sunlight?"*)
2. Your voice is transcribed by **ElevenLabs Speech-to-Text**
3. The query is embedded and searched against a semantic index in **turbopuffer**
4. **ElevenLabs TTS** narrates a summary of the top results back to you
5. Matching transcript clips are displayed with timestamps and relevance scores

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 · TypeScript · Tailwind CSS |
| Voice input | ElevenLabs Scribe (speech-to-text) |
| Voice output | ElevenLabs TTS (turbo v2.5) |
| Vector search | turbopuffer |
| Embeddings | OpenAI `text-embedding-3-small` |

---

## Getting started

### 1. Clone & install

```bash
git clone https://github.com/Officialhomie/turbojack.git
cd turbojack
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your keys in `.env.local`:

```
ELEVENLABS_API_KEY=...     # https://elevenlabs.io/app/settings/api-keys
TURBOPUFFER_API_KEY=...    # https://turbopuffer.com/dashboard
OPENAI_API_KEY=...         # https://platform.openai.com/api-keys
```

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Seed the index

On first run, click **"Seed"** in the app to load the sample podcast clips into turbopuffer. This only needs to be done once.

You can also seed via the API:
```bash
curl -X POST http://localhost:3000/api/index-podcasts
```

---

## Project structure

```
turbojack/
├── app/
│   ├── page.tsx                  # Main UI
│   ├── layout.tsx
│   └── api/
│       ├── search/route.ts       # Voice → transcribe → turbopuffer search
│       ├── narrate/route.ts      # Results → ElevenLabs TTS
│       └── index-podcasts/route.ts  # Seed clips into turbopuffer
├── components/
│   ├── VoiceRecorder.tsx         # Mic input + text fallback
│   ├── SearchResults.tsx         # Clip cards with relevance scores
│   └── AudioPlayer.tsx           # Narration playback
└── lib/
    ├── turbopuffer.ts            # Index + query functions
    ├── elevenlabs.ts             # TTS + transcription
    ├── embeddings.ts             # OpenAI embeddings
    └── sampleData.ts             # Demo podcast clips
```

---

## Adding your own podcast clips

POST to `/api/index-podcasts` with a JSON body:

```json
{
  "clips": [
    {
      "id": "unique-id",
      "podcastName": "My Podcast",
      "episodeTitle": "Episode 42",
      "speaker": "Guest Name",
      "transcript": "The actual quote or passage...",
      "startTime": 120,
      "endTime": 145,
      "audioUrl": "https://...",
      "publishedAt": "2024-01-01"
    }
  ]
}
```

---

*ElevenHacks Hack #4 submission · github.com/Officialhomie/turbojack*

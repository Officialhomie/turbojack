import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SoundScout — Voice-Powered Podcast Search',
  description:
    'Ask a question by voice and find the exact podcast moment you are looking for. Powered by ElevenLabs and turbopuffer.',
  openGraph: {
    title: 'SoundScout',
    description: 'Find any podcast moment with your voice.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

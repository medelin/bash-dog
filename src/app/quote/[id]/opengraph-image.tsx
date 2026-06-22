import { ImageResponse } from 'next/og'
import { prisma } from '@/lib/prisma'

export const runtime = 'edge'
export const alt = 'bash.dog - Funny AI Quote'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const sourceColors: Record<string, string> = {
  CHATGPT: '#10a37e',
  CLAUDE: '#d97706',
  GEMINI: '#4285f4',
  GROK: '#6b7280',
  GITHUB_COPILOT: '#8b5cf6',
  CURSOR: '#06b6d4',
  OPENCODE: '#eab308',
  OLLAMA: '#ec4899',
  OTHER: '#6b7280',
}

const sourceNames: Record<string, string> = {
  CHATGPT: 'ChatGPT',
  CLAUDE: 'Claude',
  GEMINI: 'Gemini',
  GROK: 'Grok',
  GITHUB_COPILOT: 'GitHub Copilot',
  CURSOR: 'Cursor',
  OPENCODE: 'OpenCode',
  OLLAMA: 'Ollama',
  OTHER: 'Other',
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  let quote = null
  try {
    quote = await prisma.quotes.findUnique({
      where: { id },
      select: { content: true, source: true, score: true },
    })
  } catch (e) {
    console.error('Error fetching quote for OG image:', e)
  }

  if (!quote) {
    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            fontFamily: 'monospace',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 64 }}>🐕</span>
            <span style={{ fontSize: 48, fontWeight: 'bold' }}>bash.dog</span>
          </div>
          <div style={{ fontSize: 24, color: '#94a3b8', marginTop: 24 }}>
            Quote not found
          </div>
        </div>
      ),
      { ...size }
    )
  }

  const sourceColor = sourceColors[quote.source] || sourceColors.OTHER
  const sourceName = sourceNames[quote.source] || quote.source
  const truncatedContent = quote.content.length > 200 
    ? quote.content.substring(0, 197) + '...' 
    : quote.content

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          fontFamily: 'monospace',
          padding: 48,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 32,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 48 }}>🐕</span>
            <span style={{ fontSize: 36, fontWeight: 'bold' }}>bash.dog</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: sourceColor + '20',
              border: `2px solid ${sourceColor}`,
              borderRadius: 9999,
              padding: '8px 16px',
            }}
          >
            <span style={{ fontSize: 20 }}>🤖</span>
            <span style={{ fontSize: 20, fontWeight: 'bold' }}>{sourceName}</span>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            backgroundColor: '#1e293b',
            borderRadius: 16,
            padding: 32,
            borderLeft: `6px solid ${sourceColor}`,
          }}
        >
          <pre
            style={{
              fontSize: 24,
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              margin: 0,
              color: '#e2e8f0',
            }}
          >
            {truncatedContent}
          </pre>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 32,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 28 }}>👍</span>
            <span
              style={{
                fontSize: 32,
                fontWeight: 'bold',
                color: quote.score > 0 ? '#22c55e' : quote.score < 0 ? '#ef4444' : '#94a3b8',
              }}
            >
              {quote.score > 0 ? '+' : ''}{quote.score}
            </span>
          </div>
          <div style={{ fontSize: 20, color: '#64748b' }}>
            AI says the funniest things
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}

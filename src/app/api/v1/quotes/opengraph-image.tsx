import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'bash.dog - Funny AI Quotes'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
          <span style={{ fontSize: 80 }}>🐕</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 64, fontWeight: 'bold' }}>bash.dog</span>
            <span style={{ fontSize: 24, color: '#94a3b8' }}>AI says the funniest things</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 16,
            marginTop: 32,
          }}
        >
          {['ChatGPT', 'Claude', 'Gemini', 'Copilot'].map((name) => (
            <div
              key={name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#1e293b',
                borderRadius: 9999,
                padding: '12px 20px',
                border: '2px solid #334155',
              }}
            >
              <span style={{ fontSize: 20 }}>🤖</span>
              <span style={{ fontSize: 18 }}>{name}</span>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 28, color: '#64748b', marginTop: 48 }}>
          A collection of funny AI quotes • Like bash.org for AI
        </div>
      </div>
    ),
    { ...size }
  )
}

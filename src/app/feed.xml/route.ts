import { prisma } from '@/lib/prisma'

const SITE_URL = 'https://bash.dog'
const SITE_TITLE = 'bash.dog - Funny AI Quotes'
const SITE_DESCRIPTION = 'A collection of the funniest, weirdest, and most unexpected things AI has said'

export async function GET() {
  let quotes: {
    id: string
    content: string
    source: string
    createdAt: Date
    score: number
  }[] = []

  try {
    quotes = await prisma.quotes.findMany({
      where: { status: 'APPROVED' },
      select: {
        id: true,
        content: true,
        source: true,
        createdAt: true,
        score: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
  } catch (e) {
    console.error('Error fetching quotes for RSS:', e)
  }

  const rssItems = quotes.map((quote) => {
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
    const sourceName = sourceNames[quote.source] || quote.source
    const title = `${sourceName}: "${quote.content.substring(0, 60)}${quote.content.length > 60 ? '...' : ''}"`
    
    return `
    <item>
      <title><![CDATA[${title}]]></title>
      <link>${SITE_URL}/quote/${quote.id}</link>
      <guid isPermaLink="true">${SITE_URL}/quote/${quote.id}</guid>
      <pubDate>${quote.createdAt.toUTCString()}</pubDate>
      <description><![CDATA[${quote.content}]]></description>
      <source>${sourceName}</source>
      <category>AI Quotes</category>
    </item>`
  }).join('')

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${SITE_TITLE}</title>
    <link>${SITE_URL}</link>
    <description>${SITE_DESCRIPTION}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    <generator>bash.dog RSS Generator</generator>
    <webMaster>contact@bash.dog</webMaster>
    <ttl>60</ttl>
    ${rssItems}
  </channel>
</rss>`

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  })
}

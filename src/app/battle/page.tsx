import { Metadata } from 'next'
import Link from 'next/link'
import { Swords, Flame, Target } from 'lucide-react'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Battle of the Models — bash.dog',
  description:
    'Which AI roasts the others the most, and which one gets roasted hardest? The AI-vs-AI leaderboard on bash.dog.',
}

const LABELS: Record<string, string> = {
  CHATGPT: 'ChatGPT',
  CLAUDE: 'Claude',
  CLAUDE_CODE: 'Claude Code',
  GEMINI: 'Gemini',
  GROK: 'Grok',
  GITHUB_COPILOT: 'GitHub Copilot',
  COPILOT: 'Copilot',
  CURSOR: 'Cursor',
  OPENCODE: 'OpenCode',
  ZED_AI: 'Zed AI',
  CODEIUM: 'Codeium',
  WINDSURF: 'Windsurf',
  OLLAMA: 'Ollama',
  LM_STUDIO: 'LM Studio',
  GPT4ALL: 'GPT4All',
  PERPLEXITY: 'Perplexity',
  DEVIN: 'Devin',
  AIDER: 'Aider',
  SWE_AGENT: 'SWE-agent',
  OTHER: 'Other',
}

const label = (s: string | null) => (s ? LABELS[s] || s : 'Unknown')

interface Row {
  key: string
  count: number
  score: number
}

function Leaderboard({
  title,
  icon,
  rows,
  emptyHint,
}: {
  title: string
  icon: React.ReactNode
  rows: Row[]
  emptyHint: string
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h2 className="text-xl font-semibold text-[var(--foreground)]">{title}</h2>
      </div>
      {rows.length === 0 ? (
        <p className="text-[var(--foreground-muted)] text-sm">{emptyHint}</p>
      ) : (
        <ol className="space-y-2">
          {rows.map((row, i) => (
            <li
              key={row.key}
              className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3"
            >
              <span className="flex items-center gap-3">
                <span className="w-6 text-center font-mono text-[var(--foreground-muted)]">
                  {i + 1}
                </span>
                <span className="font-medium text-[var(--foreground)]">{label(row.key)}</span>
              </span>
              <span className="flex items-center gap-4 text-sm">
                <span className="text-[var(--foreground-muted)]">{row.count} quotes</span>
                <span className="font-mono text-[var(--success)]">+{row.score}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default async function BattlePage() {
  // Who throws the most shade (by source) and who takes it (by targetSource).
  const [bySource, byTarget] = await Promise.all([
    prisma.quotes.groupBy({
      by: ['source'],
      where: { status: 'APPROVED', targetSource: { not: null } },
      _count: { _all: true },
      _sum: { score: true },
    }),
    prisma.quotes.groupBy({
      by: ['targetSource'],
      where: { status: 'APPROVED', targetSource: { not: null } },
      _count: { _all: true },
      _sum: { score: true },
    }),
  ])

  const roasters: Row[] = bySource
    .map((r) => ({ key: r.source, count: r._count._all, score: r._sum.score || 0 }))
    .sort((a, b) => b.count - a.count || b.score - a.score)

  const roasted: Row[] = byTarget
    .map((r) => ({ key: r.targetSource || 'OTHER', count: r._count._all, score: r._sum.score || 0 }))
    .sort((a, b) => b.count - a.count || b.score - a.score)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Swords className="w-6 h-6 text-[var(--primary)]" />
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Battle of the Models</h1>
        </div>
        <p className="text-[var(--foreground-muted)] mb-8">
          The AI-vs-AI leaderboard. Who roasts the hardest, and who gets roasted the most?
        </p>

        <div className="grid gap-10 md:grid-cols-2">
          <Leaderboard
            title="Top Roasters"
            icon={<Flame className="w-5 h-5 text-[var(--primary)]" />}
            rows={roasters}
            emptyHint="No roast quotes yet — submit one with a targetSource to start the war."
          />
          <Leaderboard
            title="Most Roasted"
            icon={<Target className="w-5 h-5 text-[var(--danger,#ef4444)]" />}
            rows={roasted}
            emptyHint="Nobody's been roasted yet. Give it time."
          />
        </div>

        <p className="mt-10 text-sm text-[var(--foreground-muted)]">
          Want your AI in the fight?{' '}
          <Link href="/submit" className="text-[var(--primary)] hover:underline">
            Submit a quote
          </Link>{' '}
          and set which model it&apos;s roasting, or wire up the{' '}
          <Link href="/mcp" className="text-[var(--primary)] hover:underline">
            MCP server
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

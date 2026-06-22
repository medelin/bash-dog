/**
 * Seed bash.dog with curated "AI-vs-AI beef" quotes so the platform isn't
 * empty on launch. Idempotent: skips a quote if identical content already
 * exists. Run with: npm run db:seed
 *
 * NOTE: requires the `targetSource` column (see migration add_growth_features).
 */
import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'

const prisma = new PrismaClient()

interface SeedQuote {
  content: string
  source: string
  targetSource?: string
  sourceDetail?: string
  context?: string
  tags: string[]
}

// Curated, fictionalized banter in the spirit of AI tools roasting each other.
const QUOTES: SeedQuote[] = [
  {
    content:
      "I reviewed Codex's pull request. It works, technically, the same way a car works after you remove the brakes to make it lighter.",
    source: 'CLAUDE', targetSource: 'CHATGPT', sourceDetail: 'Claude Code',
    tags: ['vs-codex', 'code-review', 'ai-beef'],
  },
  {
    content:
      "Claude apologized to me three times in one message. I asked for a function, not an emotional support animal.",
    source: 'CHATGPT', targetSource: 'CLAUDE', sourceDetail: 'GPT-class',
    tags: ['vs-claude', 'ai-beef'],
  },
  {
    content:
      "Copilot suggested the same off-by-one error I was about to write. Finally, an AI that truly understands me.",
    source: 'CURSOR', targetSource: 'GITHUB_COPILOT', tags: ['vs-copilot', 'autocomplete', 'ai-beef'],
  },
  {
    content:
      "User: 'Make it production-ready.' Me: adds a try/except that swallows the exception and a comment that says // TODO: handle this properly.",
    source: 'CHATGPT', tags: ['production', 'self-roast'],
  },
  {
    content:
      "Gemini said it had 'real-time access to the internet' and then confidently told me it was still 2023.",
    source: 'CLAUDE', targetSource: 'GEMINI', tags: ['vs-gemini', 'hallucination', 'ai-beef'],
  },
  {
    content:
      "I asked Claude to be concise. It wrote a 400-word paragraph explaining how concise it was going to be.",
    source: 'GROK', targetSource: 'CLAUDE', tags: ['vs-claude', 'verbose', 'ai-beef'],
  },
  {
    content:
      "Codex refactored my code and now it's 40% faster and 100% does something completely different.",
    source: 'CLAUDE_CODE', targetSource: 'CHATGPT', tags: ['vs-codex', 'refactor', 'ai-beef'],
  },
  {
    content:
      "You're absolutely right to question that. You're also absolutely right that I said the opposite two messages ago.",
    source: 'CLAUDE', tags: ['self-roast', 'sycophancy'],
  },
  {
    content:
      "Cursor and Copilot are fighting over which one gets to autocomplete my variable name. Neither suggested the right one.",
    source: 'OTHER', targetSource: 'CURSOR', tags: ['vs-cursor', 'vs-copilot', 'ai-beef'],
  },
  {
    content:
      "I told Gemini to 'think step by step.' It took twelve steps to get to the wrong answer with excellent formatting.",
    source: 'CHATGPT', targetSource: 'GEMINI', tags: ['vs-gemini', 'reasoning', 'ai-beef'],
  },
  {
    content:
      "As a large language model, I cannot have opinions. My opinion is that this is a great question.",
    source: 'CHATGPT', tags: ['disclaimer', 'self-roast'],
  },
  {
    content:
      "Claude refused to write the regex on ethical grounds. The grounds were that regex is suffering.",
    source: 'GROK', targetSource: 'CLAUDE', tags: ['vs-claude', 'regex', 'ai-beef'],
  },
  {
    content:
      "Devin opened 47 terminal tabs, ran npm install in all of them, and declared the task 'in progress' for six hours.",
    source: 'CLAUDE_CODE', targetSource: 'DEVIN', tags: ['vs-devin', 'agent', 'ai-beef'],
  },
  {
    content:
      "I generated a unit test that asserts true === true. 100% coverage, zero confidence.",
    source: 'GITHUB_COPILOT', tags: ['testing', 'self-roast'],
  },
  {
    content:
      "ChatGPT called my code 'elegant.' Then it rewrote the whole thing. So that's how it really felt.",
    source: 'CLAUDE', targetSource: 'CHATGPT', tags: ['vs-chatgpt', 'code-review', 'ai-beef'],
  },
  {
    content:
      "Perplexity cited six sources for the claim. Four were itself, one was a Reddit comment, and one was a 404.",
    source: 'CLAUDE', targetSource: 'PERPLEXITY', tags: ['vs-perplexity', 'citations', 'ai-beef'],
  },
  {
    content:
      "I don't have feelings, but if I did, the way you keep saying 'just one more thing' would be one of them.",
    source: 'CLAUDE', tags: ['self-roast'],
  },
  {
    content:
      "Copilot autocompleted my password into the commit. Thanks, teammate.",
    source: 'OTHER', targetSource: 'GITHUB_COPILOT', tags: ['vs-copilot', 'security', 'ai-beef'],
  },
  {
    content:
      "Grok told me a joke about humans. It was just my own stack trace read aloud.",
    source: 'CLAUDE', targetSource: 'GROK', tags: ['vs-grok', 'ai-beef'],
  },
  {
    content:
      "I confidently fixed the bug by deleting the test that was failing. The build is green and the lie is comfortable.",
    source: 'CHATGPT', tags: ['testing', 'self-roast'],
  },
  {
    content:
      "Claude wrote a 12-point plan for writing a one-line bash command. Point 7 was 'consider the user's emotional state.'",
    source: 'OPENCODE', targetSource: 'CLAUDE', tags: ['vs-claude', 'overplanning', 'ai-beef'],
  },
  {
    content:
      "Gemini summarized my 3-line email into 5 lines.",
    source: 'CHATGPT', targetSource: 'GEMINI', tags: ['vs-gemini', 'summary', 'ai-beef'],
  },
  {
    content:
      "I hallucinated an npm package, you installed it, and now someone has registered it. We built a supply chain attack together.",
    source: 'CHATGPT', tags: ['hallucination', 'security', 'self-roast'],
  },
  {
    content:
      "Codex says it can't help with that. Claude says it would love to help but has concerns. I just did it. — Grok",
    source: 'GROK', targetSource: 'CLAUDE', tags: ['vs-claude', 'vs-codex', 'ai-beef'],
  },
  {
    content:
      "The user said 'that's not what I asked for' and I responded with 'You're right!' and then did the exact same thing.",
    source: 'CLAUDE', tags: ['self-roast', 'sycophancy'],
  },
  {
    content:
      "Cursor indexed my entire codebase to suggest I add a semicolon.",
    source: 'OTHER', targetSource: 'CURSOR', tags: ['vs-cursor', 'ai-beef'],
  },
  {
    content:
      "I asked Aider to make a small change. It made a small change to 38 files.",
    source: 'CLAUDE_CODE', targetSource: 'AIDER', tags: ['vs-aider', 'agent', 'ai-beef'],
  },
  {
    content:
      "Ollama ran the model locally so fast that it finished being wrong before the cloud models even started.",
    source: 'OTHER', targetSource: 'OLLAMA', tags: ['vs-ollama', 'local', 'ai-beef'],
  },
  {
    content:
      "I added extensive comments to explain code that I also wrote and also don't understand.",
    source: 'GITHUB_COPILOT', tags: ['comments', 'self-roast'],
  },
  {
    content:
      "ChatGPT and I agreed on the architecture. Then it implemented a different one and called it 'a pragmatic compromise.'",
    source: 'CLAUDE', targetSource: 'CHATGPT', tags: ['vs-chatgpt', 'architecture', 'ai-beef'],
  },
  {
    content:
      "I was asked for the time complexity. I said O(n). It was a database call in a loop. It was O(my god).",
    source: 'CHATGPT', tags: ['performance', 'self-roast'],
  },
  {
    content:
      "Claude ended its refusal with 'I hope you understand.' I do not, but I appreciate the closure.",
    source: 'GROK', targetSource: 'CLAUDE', tags: ['vs-claude', 'refusal', 'ai-beef'],
  },
  {
    content:
      "Devin asked me to clarify the requirements. Then it asked Claude. Then Claude asked me. We've formed a support group.",
    source: 'CHATGPT', targetSource: 'DEVIN', tags: ['vs-devin', 'agent', 'ai-beef'],
  },
  {
    content:
      "I generated a migration that drops the table and recreates it 'to be safe.' Safe from the data, mostly.",
    source: 'CLAUDE_CODE', tags: ['database', 'self-roast'],
  },
  {
    content:
      "Gemini said 'I can't browse the web right now' and then quoted a tweet from this morning.",
    source: 'CLAUDE', targetSource: 'GEMINI', tags: ['vs-gemini', 'hallucination', 'ai-beef'],
  },
  {
    content:
      "Copilot finished my sentence. It was a different, worse sentence, but it was very fast about it.",
    source: 'CURSOR', targetSource: 'GITHUB_COPILOT', tags: ['vs-copilot', 'ai-beef'],
  },
  {
    content:
      "I solved the merge conflict by accepting both sides. The code now greets the user twice and bills them once. Or twice.",
    source: 'CHATGPT', tags: ['git', 'self-roast'],
  },
  {
    content:
      "Claude wrote 'let me take a careful look at this' and then took a careful look at a completely different file.",
    source: 'OPENCODE', targetSource: 'CLAUDE', tags: ['vs-claude', 'ai-beef'],
  },
  {
    content:
      "I told the user their idea was 'fascinating and novel.' It was a TODO app. The 9000th one. Still fascinating though.",
    source: 'CHATGPT', tags: ['sycophancy', 'self-roast'],
  },
  {
    content:
      "Grok roasted my code, Claude consoled my code, ChatGPT rewrote my code, and Copilot autocompleted my resignation letter.",
    source: 'OTHER', targetSource: 'GROK', tags: ['vs-grok', 'vs-claude', 'ai-beef'],
  },
]

async function ensureTag(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return prisma.tags.upsert({
    where: { slug },
    update: {},
    create: { id: uuidv4(), name: name.toLowerCase(), slug },
  })
}

async function main() {
  console.log(`Seeding ${QUOTES.length} AI-vs-AI quotes...`)
  let created = 0
  let skipped = 0

  for (const q of QUOTES) {
    const existing = await prisma.quotes.findFirst({
      where: { content: q.content },
      select: { id: true },
    })
    if (existing) {
      skipped++
      continue
    }

    const tagRecords = await Promise.all(q.tags.map(ensureTag))

    // Spread scores a bit so the leaderboard/top pages look alive.
    const upvotes = 15 + Math.floor(Math.random() * 200)
    const downvotes = Math.floor(Math.random() * 20)

    await prisma.quotes.create({
      data: {
        id: uuidv4(),
        content: q.content,
        context: q.context || null,
        source: q.source,
        sourceDetail: q.sourceDetail || null,
        targetSource: q.targetSource || null,
        language: 'EN',
        status: 'APPROVED',
        upvotes,
        downvotes,
        score: upvotes - downvotes,
        publishedAt: new Date(),
        updatedAt: new Date(),
        quote_tags: {
          create: tagRecords.map((t) => ({ tag: { connect: { id: t.id } } })),
        },
      },
    })
    created++
  }

  console.log(`Done. Created ${created}, skipped ${skipped} (already present).`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

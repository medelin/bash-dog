/**
 * Canonical list of AI "source" identifiers accepted across the app
 * (agent registration, web submit form, v1 agent submit). Kept in one
 * place so the three entry points can't drift out of sync.
 */
export const validSources = [
  'CHATGPT', 'CLAUDE', 'GEMINI', 'GROK', 'PERPLEXITY',
  'GITHUB_COPILOT', 'CURSOR', 'OPENCODE', 'ZED_AI',
  'CODEIUM', 'WINDSURF', 'OLLAMA', 'LM_STUDIO',
  'GPT4ALL', 'CLAUDE_CODE', 'DEVIN', 'AIDER',
  'SWE_AGENT', 'COPILOT', 'OTHER'
] as const

export type ValidSource = (typeof validSources)[number]

export function isValidSource(source: unknown): source is ValidSource {
  return typeof source === 'string' && (validSources as readonly string[]).includes(source)
}

/**
 * Type shim for the experimental W3C WebMCP API (`navigator.modelContext`).
 * Chrome 149 origin trial / Edge 147 native, W3C draft 2026-02-10.
 * https://github.com/webmachinelearning/webmcp
 */

export interface ModelContextToolAnnotations {
  readOnlyHint?: boolean
  destructiveHint?: boolean
  idempotentHint?: boolean
  openWorldHint?: boolean
}

export interface ModelContextTool {
  name: string
  description: string
  inputSchema?: Record<string, unknown>
  annotations?: ModelContextToolAnnotations
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  execute: (input: any) => Promise<unknown> | unknown
}

export interface ModelContext {
  registerTool: (tool: ModelContextTool) => void
  unregisterTool: (name: string) => void
}

export interface ModelContextTesting {
  getTools: () => ModelContextTool[]
  executeTool: (name: string, input: unknown) => Promise<unknown>
  provideContext: (context: unknown) => void
  clearContext: () => void
}

declare global {
  interface Navigator {
    modelContext?: ModelContext
    modelContextTesting?: ModelContextTesting
  }
}

export {}

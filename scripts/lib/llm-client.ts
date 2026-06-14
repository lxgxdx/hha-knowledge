/**
 * OpenAI-compatible LLM client for hha-knowledge scripts.
 *
 * Mirrors the protocol of ha-ai-designer/apps/daemon/src/llm-client.ts
 * but is intentionally STANDALONE — it does NOT depend on the
 * ha-ai-designer workspace, so a human can run `pnpm scripts/learn`
 * from the hha-knowledge checkout without bringing up the daemon.
 *
 * Config is read from environment variables:
 *   LLM_BASE_URL   e.g. https://api.minimaxi.com/v1
 *   LLM_API_KEY    e.g. sk-cp-...
 *   LLM_MODEL      e.g. MiniMax-Text-01
 *
 * The apiKey is NEVER logged. baseUrl + model + intent are logged at
 * INFO so the operator can see which LLM handled a rewrite.
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
}

export interface ChatResponse {
  id: string;
  model: string;
  choices?: {
    index: number;
    message: ChatMessage;
    finish_reason: string | null;
  }[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class LlmError extends Error {
  override readonly name = 'LlmError';
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message);
  }
}

function requireEnv(key: string): string {
  const v = process.env[key];
  if (!v) {
    throw new LlmError(
      `${key} is not set. Source your ha-ai-designer/data/config.json env, e.g.:

  export LLM_BASE_URL=https://api.minimaxi.com/v1
  export LLM_API_KEY=sk-cp-...
  export LLM_MODEL=MiniMax-Text-01

(see wiki/AGENTS.md "与 ha-ai-designer 的关系" for the full pattern)`,
      0,
    );
  }
  return v;
}

export function loadLlmEnv(): { baseUrl: string; apiKey: string; model: string } {
  return {
    baseUrl: requireEnv('LLM_BASE_URL'),
    apiKey: process.env.LLM_API_KEY ?? '',
    model: requireEnv('LLM_MODEL'),
  };
}

export async function chat(req: ChatRequest): Promise<ChatResponse> {
  const { baseUrl, apiKey, model } = loadLlmEnv();
  const url = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      ...req,
      model,
      stream: false,
      temperature: req.temperature ?? 0.2,
      max_tokens: req.max_tokens ?? 4000,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new LlmError(
      `LLM ${res.status} ${res.statusText}: ${text.slice(0, 500)}`,
      res.status,
      text,
    );
  }
  return (await res.json()) as ChatResponse;
}

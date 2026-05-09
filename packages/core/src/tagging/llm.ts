import type { LLMConfig } from '../types/index.js';

export interface LLMEnrichment {
  summary: string;
  tags: string[];
}

const PROMPT = `You enrich a knowledge wiki entry. Read the title and body, then return JSON only:
{"summary": "<<=2 sentence summary>>", "tags": ["tag1","tag2",...up to 8]}
No prose outside JSON. Tags lowercase, kebab-case, no leading hashes.`;

export async function llmEnrich(
  cfg: LLMConfig,
  title: string,
  body: string,
): Promise<LLMEnrichment | null> {
  if (cfg.provider === 'none') return null;
  const trimmed = body.slice(0, 8000);
  const userMsg = `TITLE: ${title}\n\nBODY:\n${trimmed}`;
  try {
    if (cfg.provider === 'ollama') return await callOllama(cfg, userMsg);
    if (cfg.provider === 'openai') return await callOpenAI(cfg, userMsg);
    if (cfg.provider === 'anthropic') return await callAnthropic(cfg, userMsg);
  } catch (err) {
    console.warn('[my-wiki] LLM enrich failed, skipping:', err);
  }
  return null;
}

async function callOllama(cfg: LLMConfig, user: string): Promise<LLMEnrichment | null> {
  const endpoint = cfg.endpoint ?? 'http://localhost:11434';
  const model = cfg.model ?? 'mistral:7b-instruct';
  const res = await fetch(`${endpoint}/api/generate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt: `${PROMPT}\n\n${user}`,
      stream: false,
      format: 'json',
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { response?: string };
  return parseEnrichment(data.response ?? '');
}

async function callOpenAI(cfg: LLMConfig, user: string): Promise<LLMEnrichment | null> {
  const endpoint = cfg.endpoint ?? 'https://api.openai.com/v1';
  const model = cfg.model ?? 'gpt-4o-mini';
  const res = await fetch(`${endpoint}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${cfg.apiKey ?? ''}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: PROMPT },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return parseEnrichment(data.choices?.[0]?.message?.content ?? '');
}

async function callAnthropic(cfg: LLMConfig, user: string): Promise<LLMEnrichment | null> {
  const endpoint = cfg.endpoint ?? 'https://api.anthropic.com/v1';
  const model = cfg.model ?? 'claude-haiku-4-5-20251001';
  const res = await fetch(`${endpoint}/messages`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': cfg.apiKey ?? '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 512,
      system: PROMPT,
      messages: [{ role: 'user', content: user }],
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { content?: { text?: string }[] };
  return parseEnrichment(data.content?.[0]?.text ?? '');
}

function parseEnrichment(raw: string): LLMEnrichment | null {
  if (!raw) return null;
  try {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]) as { summary?: string; tags?: string[] };
    const summary = (parsed.summary ?? '').trim();
    const tags = (parsed.tags ?? [])
      .map((t) => String(t).toLowerCase().trim().replace(/^#+/, ''))
      .filter(Boolean)
      .slice(0, 8);
    return { summary, tags };
  } catch {
    return null;
  }
}

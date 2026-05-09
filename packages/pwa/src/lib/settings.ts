import { db } from '@my-wiki/core/storage';
import type { LLMConfig } from '@my-wiki/core/types';

const KEY = 'settings:llm';
const DEFAULT: LLMConfig = { provider: 'none' };

export const llmConfigStore = {
  async get(): Promise<LLMConfig> {
    const rec = await db().index_meta.get(KEY);
    return (rec?.value as LLMConfig) ?? DEFAULT;
  },
  async set(cfg: LLMConfig): Promise<void> {
    await db().index_meta.put({ key: KEY, value: cfg, updatedAt: Date.now() });
  },
};

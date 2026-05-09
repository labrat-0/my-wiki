import type { IngestInput, IngestResult, LLMConfig } from '../types/index.js';
import { ingestUrl } from './url.js';
import { ingestFile } from './file.js';
import { ingestNote } from './note.js';
import { ingestVideoUrl, looksLikeVideoUrl } from './media.js';
import { autoTag } from '../tagging/rules.js';
import { llmEnrich } from '../tagging/llm.js';
import { saveEntry } from '../storage/entries.js';
import { onEntrySaved } from '../index/reindex.js';

export interface IngestOptions {
  llm?: LLMConfig;
  titleOverride?: string;
}

export async function ingest(input: IngestInput, opts: IngestOptions = {}): Promise<IngestResult> {
  let result: IngestResult;
  if (input.file) {
    result = await ingestFile(input.file);
  } else if (input.url) {
    result = looksLikeVideoUrl(input.url) ? await ingestVideoUrl(input.url) : await ingestUrl(input.url);
  } else if (typeof input.text === 'string') {
    result = ingestNote(input.title ?? 'Untitled note', input.text);
  } else {
    throw new Error('ingest: provide file, url, or text');
  }

  if (opts.titleOverride?.trim()) result.entry.title = opts.titleOverride.trim();

  result.entry.tags = autoTag({
    kind: result.entry.kind,
    url: result.entry.url,
    body: result.entry.body,
    title: result.entry.title,
  });

  if (opts.llm && opts.llm.provider !== 'none') {
    const enrichment = await llmEnrich(opts.llm, result.entry.title, result.entry.body);
    if (enrichment) {
      if (enrichment.summary) result.entry.summary = enrichment.summary;
      result.entry.tags = dedupe([...result.entry.tags, ...enrichment.tags]);
    }
  }

  await saveEntry(result.entry, result.blobs);
  await onEntrySaved(result.entry);
  return result;
}

function dedupe(arr: string[]): string[] {
  return [...new Set(arr.map((t) => t.trim()).filter(Boolean))];
}

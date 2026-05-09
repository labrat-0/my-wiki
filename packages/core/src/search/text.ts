import MiniSearch from 'minisearch';
import type { Entry } from '../types/index.js';
import { db } from '../storage/db.js';

export interface SearchHit {
  id: string;
  title: string;
  score: number;
  tags: string[];
  kind: string;
}

let _idx: MiniSearch<Entry> | null = null;
let _idxBuiltAt = 0;

function buildEmpty(): MiniSearch<Entry> {
  return new MiniSearch<Entry>({
    fields: ['title', 'body', 'summary', 'tags'],
    storeFields: ['title', 'tags', 'kind'],
    extractField: (doc, field) => {
      if (field === 'tags') return doc.tags.join(' ');
      const value = (doc as unknown as Record<string, unknown>)[field];
      return typeof value === 'string' ? value : '';
    },
    searchOptions: { boost: { title: 3, tags: 2 }, fuzzy: 0.2, prefix: true },
  });
}

export async function rebuildIndex(): Promise<void> {
  const entries = await db().entries.toArray();
  const idx = buildEmpty();
  idx.addAll(entries);
  _idx = idx;
  _idxBuiltAt = Date.now();
  await db().index_meta.put({ key: 'search:builtAt', value: _idxBuiltAt, updatedAt: _idxBuiltAt });
}

export async function ensureIndex(): Promise<MiniSearch<Entry>> {
  if (!_idx) await rebuildIndex();
  return _idx as MiniSearch<Entry>;
}

export async function indexUpsert(entry: Entry): Promise<void> {
  const idx = await ensureIndex();
  if (idx.has(entry.id)) idx.replace(entry);
  else idx.add(entry);
}

export async function indexRemove(id: string): Promise<void> {
  if (!_idx) return;
  if (_idx.has(id)) _idx.discard(id);
}

export async function searchText(q: string, limit = 30): Promise<SearchHit[]> {
  if (!q.trim()) return [];
  const idx = await ensureIndex();
  return idx.search(q, { combineWith: 'AND' }).slice(0, limit).map((r) => ({
    id: String(r.id),
    title: r.title as string,
    score: r.score,
    tags: (r.tags as string[]) ?? [],
    kind: r.kind as string,
  }));
}

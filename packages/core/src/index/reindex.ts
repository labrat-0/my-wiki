import type { Entry } from '../types/index.js';
import { indexUpsert, indexRemove, rebuildIndex } from '../search/text.js';
import { db } from '../storage/db.js';

export async function onEntrySaved(entry: Entry): Promise<void> {
  await indexUpsert(entry);
  await db().index_meta.put({
    key: 'lastSavedAt',
    value: Date.now(),
    updatedAt: Date.now(),
  });
}

export async function onEntryDeleted(id: string): Promise<void> {
  await indexRemove(id);
}

export async function fullReindex(): Promise<void> {
  await rebuildIndex();
}

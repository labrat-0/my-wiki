import type { IngestResult } from '../types/index.js';
import { newEntryId } from '../storage/entries.js';

export function ingestNote(title: string, body: string): IngestResult {
  const id = newEntryId();
  const now = Date.now();
  return {
    entry: {
      id,
      kind: 'note',
      title: title.trim() || 'Untitled note',
      body,
      tags: [],
      blobIds: [],
      createdAt: now,
      updatedAt: now,
    },
    blobs: [],
  };
}

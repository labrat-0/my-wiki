import { nanoid } from 'nanoid';
import type { BlobRecord, Entry } from '../types/index.js';
import { db } from './db.js';

export function newEntryId(): string {
  return nanoid(12);
}

export function newBlobId(): string {
  return `b_${nanoid(10)}`;
}

export async function saveEntry(entry: Entry, blobs: BlobRecord[] = []): Promise<void> {
  await db().transaction('rw', db().entries, db().blobs, db().tags, async () => {
    await db().entries.put(entry);
    if (blobs.length) await db().blobs.bulkPut(blobs);
    await bumpTags(entry.tags);
  });
}

export async function getEntry(id: string): Promise<Entry | undefined> {
  return db().entries.get(id);
}

export async function deleteEntry(id: string): Promise<void> {
  await db().transaction('rw', db().entries, db().blobs, async () => {
    const entry = await db().entries.get(id);
    if (!entry) return;
    await db().blobs.where('entryId').equals(id).delete();
    await db().entries.delete(id);
    await decrementTags(entry.tags);
  });
}

export async function recentEntries(limit = 50): Promise<Entry[]> {
  return db().entries.orderBy('updatedAt').reverse().limit(limit).toArray();
}

export async function entriesByTag(tag: string, limit = 100): Promise<Entry[]> {
  return db().entries.where('tags').equals(tag).limit(limit).toArray();
}

export async function getBlob(id: string): Promise<BlobRecord | undefined> {
  return db().blobs.get(id);
}

async function bumpTags(tags: string[]): Promise<void> {
  const now = Date.now();
  for (const name of tags) {
    const existing = await db().tags.get(name);
    if (existing) {
      await db().tags.put({ ...existing, count: existing.count + 1, updatedAt: now });
    } else {
      await db().tags.put({ name, count: 1, updatedAt: now });
    }
  }
}

async function decrementTags(tags: string[]): Promise<void> {
  for (const name of tags) {
    const existing = await db().tags.get(name);
    if (!existing) continue;
    const count = existing.count - 1;
    if (count <= 0) await db().tags.delete(name);
    else await db().tags.put({ ...existing, count, updatedAt: Date.now() });
  }
}

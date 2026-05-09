import Dexie, { type Table } from 'dexie';
import type { BlobRecord, Entry, IndexMeta, TagRecord } from '../types/index.js';

export class MyWikiDB extends Dexie {
  entries!: Table<Entry, string>;
  blobs!: Table<BlobRecord, string>;
  tags!: Table<TagRecord, string>;
  index_meta!: Table<IndexMeta, string>;

  constructor() {
    super('my-wiki');
    this.version(1).stores({
      entries: 'id, kind, createdAt, updatedAt, *tags, title',
      blobs: 'id, entryId',
      tags: 'name, cluster, count',
      index_meta: 'key',
    });
  }
}

let _db: MyWikiDB | null = null;

export function db(): MyWikiDB {
  if (!_db) _db = new MyWikiDB();
  return _db;
}

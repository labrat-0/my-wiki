export type EntryKind =
  | 'article'
  | 'pdf'
  | 'docx'
  | 'pptx'
  | 'xlsx'
  | 'csv'
  | 'markdown'
  | 'text'
  | 'image'
  | 'video'
  | 'note';

export interface Entry {
  id: string;
  kind: EntryKind;
  title: string;
  url?: string;
  body: string;
  summary?: string;
  tags: string[];
  source?: string;
  hero?: string;
  blobIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface BlobRecord {
  id: string;
  entryId: string;
  mime: string;
  size: number;
  filename?: string;
  data: Blob;
}

export interface TagRecord {
  name: string;
  count: number;
  cluster?: string;
  updatedAt: number;
}

export interface IndexMeta {
  key: string;
  value: unknown;
  updatedAt: number;
}

export type LLMProvider = 'none' | 'ollama' | 'openai' | 'anthropic';

export interface LLMConfig {
  provider: LLMProvider;
  endpoint?: string;
  apiKey?: string;
  model?: string;
}

export interface IngestInput {
  kind?: EntryKind;
  url?: string;
  file?: File;
  text?: string;
  title?: string;
}

export interface IngestResult {
  entry: Entry;
  blobs: BlobRecord[];
}

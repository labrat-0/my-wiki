import type { BlobRecord, EntryKind, IngestResult } from '../types/index.js';
import { newBlobId, newEntryId } from '../storage/entries.js';

export function detectKind(file: File): EntryKind {
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (name.endsWith('.pdf') || mime === 'application/pdf') return 'pdf';
  if (name.endsWith('.docx')) return 'docx';
  if (name.endsWith('.pptx')) return 'pptx';
  if (name.endsWith('.xlsx')) return 'xlsx';
  if (name.endsWith('.csv') || mime === 'text/csv') return 'csv';
  if (name.endsWith('.md') || name.endsWith('.markdown')) return 'markdown';
  return 'text';
}

export async function ingestFile(file: File): Promise<IngestResult> {
  const kind = detectKind(file);
  const id = newEntryId();
  const now = Date.now();
  const blob: BlobRecord = {
    id: newBlobId(),
    entryId: id,
    mime: file.type || 'application/octet-stream',
    size: file.size,
    filename: file.name,
    data: file,
  };

  let body = '';
  let title = file.name;

  if (kind === 'markdown' || kind === 'text' || kind === 'csv') {
    body = await file.text();
    title = firstLineTitle(body) || file.name;
  } else if (kind === 'pdf') {
    body = await parsePdf(file);
  } else if (kind === 'docx') {
    body = await parseDocx(file);
  } else if (kind === 'xlsx') {
    body = await parseXlsx(file);
  } else if (kind === 'pptx') {
    body = await parsePptx(file);
  } else if (kind === 'image') {
    body = `![${file.name}](blob:${blob.id})`;
  } else if (kind === 'video') {
    body = `Video file: ${file.name}`;
  }

  return {
    entry: {
      id,
      kind,
      title,
      body,
      tags: [],
      blobIds: [blob.id],
      createdAt: now,
      updatedAt: now,
    },
    blobs: [blob],
  };
}

function firstLineTitle(body: string): string {
  const line = body.split(/\r?\n/).map((l) => l.trim()).find(Boolean) ?? '';
  return line.replace(/^#+\s*/, '').slice(0, 120);
}

async function parsePdf(file: File): Promise<string> {
  const pdfjs = await import(/* @vite-ignore */ 'pdfjs-dist');
  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;
  const out: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((it: { str?: string }) => it.str ?? '').join(' ');
    out.push(`## Page ${i}\n\n${pageText.trim()}`);
  }
  return out.join('\n\n');
}

async function parseDocx(file: File): Promise<string> {
  const mammoth = await import(/* @vite-ignore */ 'mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToMarkdown({ arrayBuffer });
  return result.value;
}

async function parseXlsx(file: File): Promise<string> {
  const xlsx = await import(/* @vite-ignore */ 'xlsx');
  const data = new Uint8Array(await file.arrayBuffer());
  const wb = xlsx.read(data, { type: 'array' });
  const out: string[] = [];
  for (const name of wb.SheetNames) {
    const sheet = wb.Sheets[name];
    const csv = xlsx.utils.sheet_to_csv(sheet);
    out.push(`## ${name}\n\n\`\`\`csv\n${csv}\n\`\`\``);
  }
  return out.join('\n\n');
}

async function parsePptx(file: File): Promise<string> {
  const JSZip = (await import(/* @vite-ignore */ 'jszip')).default;
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const slides = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort();
  const out: string[] = [];
  for (const path of slides) {
    const xml = await zip.files[path].async('string');
    const text = xml.replace(/<a:t>([^<]*)<\/a:t>/g, '\n$1\n').replace(/<[^>]+>/g, ' ');
    out.push(`## ${path.replace('ppt/slides/', '')}\n\n${text.replace(/\s+/g, ' ').trim()}`);
  }
  return out.join('\n\n');
}

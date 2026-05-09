import type { IngestResult } from '../types/index.js';
import { newEntryId } from '../storage/entries.js';

const VIDEO_HOSTS = /(?:youtube\.com|youtu\.be|vimeo\.com|tiktok\.com|twitch\.tv)/i;

export function looksLikeVideoUrl(url: string): boolean {
  try {
    return VIDEO_HOSTS.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function videoEmbedMeta(url: string): { thumb?: string; embed?: string; provider: string } {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = u.searchParams.get('v');
      if (id) return { thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, embed: `https://www.youtube.com/embed/${id}`, provider: 'youtube' };
    }
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '');
      if (id) return { thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, embed: `https://www.youtube.com/embed/${id}`, provider: 'youtube' };
    }
    if (host === 'vimeo.com') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id) return { embed: `https://player.vimeo.com/video/${id}`, provider: 'vimeo' };
    }
    return { provider: host };
  } catch {
    return { provider: 'unknown' };
  }
}

export async function ingestVideoUrl(url: string): Promise<IngestResult> {
  const meta = videoEmbedMeta(url);
  const id = newEntryId();
  const now = Date.now();
  return {
    entry: {
      id,
      kind: 'video',
      title: url,
      url,
      body: `Video link saved.\n\nProvider: ${meta.provider}\n\nEmbed: ${meta.embed ?? '(none)'}`,
      tags: [],
      hero: meta.thumb,
      source: meta.provider,
      blobIds: [],
      createdAt: now,
      updatedAt: now,
    },
    blobs: [],
  };
}

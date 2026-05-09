import type { EntryKind } from '../types/index.js';

const DOMAIN_TAGS: Record<string, string[]> = {
  'youtube.com': ['video', 'youtube'],
  'youtu.be': ['video', 'youtube'],
  'vimeo.com': ['video', 'vimeo'],
  'github.com': ['code', 'github'],
  'gitlab.com': ['code', 'gitlab'],
  'arxiv.org': ['research', 'paper'],
  'pubmed.ncbi.nlm.nih.gov': ['research', 'medical'],
  'wikipedia.org': ['reference', 'wiki'],
  'stackoverflow.com': ['code', 'qa'],
  'news.ycombinator.com': ['hn', 'discussion'],
  'reddit.com': ['reddit', 'discussion'],
  'twitter.com': ['social'],
  'x.com': ['social'],
  'medium.com': ['blog'],
  'substack.com': ['blog'],
};

const STOP_WORDS = new Set([
  'a','an','and','are','as','at','be','but','by','for','from','has','have','he','in','is','it',
  'its','of','on','or','that','the','this','to','was','were','will','with','you','your','i','we',
  'they','them','our','their','if','then','than','so','not','no','do','does','did','can','could',
  'would','should','about','into','over','under','more','most','some','any','each','also',
]);

export function tagsForKind(kind: EntryKind): string[] {
  return [`type:${kind}`];
}

export function tagsForDomain(url: string | undefined): string[] {
  if (!url) return [];
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    for (const [domain, tags] of Object.entries(DOMAIN_TAGS)) {
      if (host === domain || host.endsWith(`.${domain}`)) return [...tags, `domain:${host}`];
    }
    return [`domain:${host}`];
  } catch {
    return [];
  }
}

export function extractKeywords(text: string, max = 8): string[] {
  if (!text) return [];
  const counts = new Map<string, number>();
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 4 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([t]) => t);
}

export function autoTag(input: { kind: EntryKind; url?: string; body: string; title: string }): string[] {
  const tags = new Set<string>([
    ...tagsForKind(input.kind),
    ...tagsForDomain(input.url),
    ...extractKeywords(`${input.title} ${input.body}`, 6),
  ]);
  return [...tags];
}

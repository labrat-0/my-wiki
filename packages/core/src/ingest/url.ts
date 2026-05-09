import { Readability } from '@mozilla/readability';
import type { IngestResult } from '../types/index.js';
import { newEntryId } from '../storage/entries.js';

export interface UrlIngestOptions {
  fetchImpl?: typeof fetch;
  userAgent?: string;
}

export async function ingestUrl(url: string, opts: UrlIngestOptions = {}): Promise<IngestResult> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const res = await fetchImpl(url, {
    headers: opts.userAgent ? { 'user-agent': opts.userAgent } : undefined,
  });
  if (!res.ok) throw new Error(`Fetch failed for ${url}: ${res.status}`);
  const html = await res.text();
  const parsed = parseArticleHtml(html, url);
  const id = newEntryId();
  const now = Date.now();
  return {
    entry: {
      id,
      kind: 'article',
      title: parsed.title || url,
      url,
      body: parsed.markdown,
      summary: parsed.excerpt,
      tags: [],
      source: parsed.siteName,
      hero: parsed.hero,
      blobIds: [],
      createdAt: now,
      updatedAt: now,
    },
    blobs: [],
  };
}

interface ParsedArticle {
  title: string;
  markdown: string;
  excerpt: string;
  siteName?: string;
  hero?: string;
}

export function parseArticleHtml(html: string, baseUrl: string): ParsedArticle {
  if (typeof DOMParser === 'undefined') return parseArticleNoDom(html, baseUrl);
  const dom = new DOMParser().parseFromString(html, 'text/html');
  const reader = new Readability(dom);
  const article = reader.parse();
  if (!article) {
    return { title: dom.title || baseUrl, markdown: textOnly(dom.body?.innerHTML ?? ''), excerpt: '' };
  }
  const hero = pickOgImage(dom);
  return {
    title: article.title ?? dom.title ?? baseUrl,
    markdown: htmlToMarkdown(article.content ?? ''),
    excerpt: article.excerpt ?? '',
    siteName: article.siteName ?? undefined,
    hero,
  };
}

function parseArticleNoDom(html: string, baseUrl: string): ParsedArticle {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const ogImg = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
  const ogDesc = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyText = bodyMatch ? textOnly(bodyMatch[1]) : textOnly(html);
  return {
    title: titleMatch ? stripTags(titleMatch[1]).trim() : baseUrl,
    markdown: bodyText.slice(0, 12000),
    excerpt: ogDesc ? stripTags(ogDesc[1]) : '',
    hero: ogImg?.[1],
  };
}

function pickOgImage(dom: Document): string | undefined {
  const og =
    dom.querySelector('meta[property="og:image"]') ||
    dom.querySelector('meta[name="twitter:image"]');
  return og?.getAttribute('content') ?? undefined;
}

function textOnly(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function htmlToMarkdown(html: string): string {
  let s = html;
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<\/p\s*>/gi, '\n\n');
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, lvl, inner) => {
    const hashes = '#'.repeat(Number(lvl));
    return `\n\n${hashes} ${stripTags(inner)}\n\n`;
  });
  s = s.replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href, inner) => `[${stripTags(inner)}](${href})`);
  s = s.replace(/<img [^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>/gi, (_m, src, alt) => `![${alt}](${src})`);
  s = s.replace(/<img [^>]*src="([^"]+)"[^>]*>/gi, (_m, src) => `![](${src})`);
  s = s.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, inner) => `**${stripTags(inner)}**`);
  s = s.replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, inner) => `*${stripTags(inner)}*`);
  s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_m, inner) => `\`${stripTags(inner)}\``);
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, inner) => `- ${stripTags(inner).trim()}\n`);
  s = stripTags(s);
  return s.replace(/\n{3,}/g, '\n\n').trim();
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
}

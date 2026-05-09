<script lang="ts">
  import { marked } from 'marked';
  import { getEntry, getBlob, deleteEntry } from '@my-wiki/core/storage';
  import { onEntryDeleted } from '@my-wiki/core/index';
  import { navigate } from '../lib/router.js';
  import type { Entry } from '@my-wiki/core/types';

  let { id } = $props<{ id: string }>();
  let entry = $state<Entry | null>(null);
  let html = $state('');
  let blobUrls = $state<Record<string, string>>({});

  $effect(() => { void load(); });

  async function load() {
    const e = await getEntry(id);
    if (!e) return;
    entry = e;
    const urls: Record<string, string> = {};
    for (const bid of e.blobIds) {
      const b = await getBlob(bid);
      if (b) urls[bid] = URL.createObjectURL(b.data);
    }
    blobUrls = urls;
    let body = e.body;
    for (const [bid, url] of Object.entries(urls)) {
      body = body.replaceAll(`blob:${bid}`, url);
    }
    html = await marked.parse(body);
  }

  async function remove() {
    if (!entry) return;
    if (!confirm('Delete this entry permanently?')) return;
    await deleteEntry(entry.id);
    await onEntryDeleted(entry.id);
    navigate('/');
  }
</script>

{#if !entry}
  <div class="mw-mono placeholder">loading…</div>
{:else}
  <article>
    <h1>{entry.title}</h1>
    {#if entry.url}
      <a class="src" href={entry.url} target="_blank" rel="noopener">↗ source</a>
    {/if}
    <div class="meta">
      <span class="mw-tag">{entry.kind}</span>
      {#each entry.tags as t}<span class="mw-tag">{t}</span>{/each}
    </div>
    {#if entry.summary}
      <div class="summary">{entry.summary}</div>
    {/if}
    {#if entry.hero}
      <img class="hero" src={entry.hero} alt="" loading="lazy" />
    {/if}
    <div class="body">{@html html}</div>
    <button class="mw-button mw-button-ghost danger" onclick={remove}>delete</button>
  </article>
{/if}

<style>
  article { display: flex; flex-direction: column; gap: 12px; }
  h1 { font-family: var(--mw-font-mono); font-size: 20px; margin: 0; }
  .src { font-family: var(--mw-font-mono); font-size: 12px; color: var(--mw-accent); text-decoration: none; }
  .meta { display: flex; gap: 4px; flex-wrap: wrap; }
  .summary {
    font-style: italic;
    color: var(--mw-text-muted);
    border-left: 2px solid var(--mw-accent);
    padding: 8px 12px;
    background: var(--mw-accent-dim);
    border-radius: 0 var(--mw-radius-sm) var(--mw-radius-sm) 0;
  }
  .hero { max-width: 100%; border-radius: var(--mw-radius); }
  .body :global(h2) { font-size: 18px; margin-top: 24px; }
  .body :global(h3) { font-size: 15px; margin-top: 18px; }
  .body :global(pre) {
    background: var(--mw-code-bg);
    padding: 12px;
    border-radius: var(--mw-radius-sm);
    overflow-x: auto;
    font-size: 12px;
  }
  .body :global(img) { max-width: 100%; border-radius: var(--mw-radius-sm); }
  .danger { color: #e88; border-color: rgba(220, 80, 80, 0.4); margin-top: 24px; }
  .placeholder {
    color: var(--mw-text-muted);
    text-align: center;
    padding: 32px;
    font-size: 12px;
    border: 1px dashed var(--mw-border);
    border-radius: var(--mw-radius);
  }
</style>

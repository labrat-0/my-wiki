<script lang="ts">
  import { searchText, type SearchHit } from '@my-wiki/core/search';
  import { recentEntries, db } from '@my-wiki/core/storage';
  import { fullReindex } from '@my-wiki/core/index';
  import type { Entry, TagRecord } from '@my-wiki/core/types';

  let query = $state('');
  let hits = $state<SearchHit[]>([]);
  let recents = $state<Entry[]>([]);
  let tags = $state<TagRecord[]>([]);
  let loading = $state(true);

  $effect(() => { void boot(); });

  async function boot() {
    await fullReindex();
    recents = await recentEntries(20);
    tags = await db().tags.orderBy('count').reverse().limit(20).toArray();
    loading = false;
  }

  let searchTimer: ReturnType<typeof setTimeout> | null = null;
  $effect(() => {
    const q = query;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
      hits = await searchText(q);
    }, 120);
  });
</script>

<header>
  <span class="logo">⬡ MY-WIKI</span>
  <span class="subtitle mw-mono">contents</span>
</header>

<input
  class="mw-input search"
  placeholder="search title, body, tags..."
  bind:value={query}
/>

{#if loading}
  <div class="placeholder mw-mono">indexing…</div>
{:else if query.trim()}
  <div class="mw-section-bar">{hits.length} hit{hits.length === 1 ? '' : 's'}</div>
  {#each hits as h (h.id)}
    <a class="mw-card item" href={`./entry.html?id=${h.id}`}>
      <div class="t">{h.title}</div>
      <div class="meta">
        <span class="mw-tag">{h.kind}</span>
        {#each h.tags.slice(0, 3) as t}<span class="mw-tag">{t}</span>{/each}
      </div>
    </a>
  {/each}
{:else}
  {#if tags.length}
    <div class="mw-section-bar">tags</div>
    <div class="tag-cloud">
      {#each tags as t (t.name)}
        <span class="mw-tag" title={`${t.count} entries`}>{t.name} · {t.count}</span>
      {/each}
    </div>
  {/if}

  <div class="mw-section-bar">recent</div>
  {#each recents as r (r.id)}
    <div class="mw-card item">
      <div class="t">{r.title}</div>
      <div class="meta">
        <span class="mw-tag">{r.kind}</span>
        {#each r.tags.slice(0, 3) as t}<span class="mw-tag">{t}</span>{/each}
      </div>
    </div>
  {/each}
{/if}

<style>
  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 1px dashed var(--mw-border);
    padding-bottom: 8px;
    margin-bottom: 10px;
  }
  .logo { font-family: var(--mw-font-mono); font-size: 12px; letter-spacing: 0.18em; color: var(--mw-accent); }
  .subtitle { font-size: 10px; color: var(--mw-text-muted); letter-spacing: 0.18em; text-transform: uppercase; }
  .search { margin-bottom: 12px; }
  .item { display: block; margin-bottom: 6px; text-decoration: none; color: inherit; }
  .t {
    font-family: var(--mw-font-mono);
    font-size: 12px;
    color: var(--mw-text);
    margin-bottom: 4px;
  }
  .meta { display: flex; gap: 4px; flex-wrap: wrap; }
  .tag-cloud { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 12px; }
  .placeholder {
    color: var(--mw-text-muted);
    font-size: 11px;
    padding: 12px;
    text-align: center;
    border: 1px dashed var(--mw-border);
    border-radius: var(--mw-radius);
  }
</style>

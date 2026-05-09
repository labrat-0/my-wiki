<script lang="ts">
  import { recentEntries, db } from '@my-wiki/core/storage';
  import { searchText, type SearchHit } from '@my-wiki/core/search';
  import { navigate } from '../lib/router.js';
  import type { Entry, TagRecord } from '@my-wiki/core/types';

  let recents = $state<Entry[]>([]);
  let tags = $state<TagRecord[]>([]);
  let q = $state('');
  let hits = $state<SearchHit[]>([]);

  $effect(() => { void boot(); });

  async function boot() {
    recents = await recentEntries(30);
    tags = await db().tags.orderBy('count').reverse().limit(40).toArray();
  }

  let timer: ReturnType<typeof setTimeout> | null = null;
  $effect(() => {
    const query = q;
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => { hits = await searchText(query); }, 120);
  });

  function go(id: string) { navigate(`/entry/${id}`); }
</script>

<input class="mw-input search" placeholder="search vault..." bind:value={q} />

{#if q.trim()}
  <div class="mw-section-bar">{hits.length} hit{hits.length === 1 ? '' : 's'}</div>
  <div class="grid">
    {#each hits as h (h.id)}
      <button class="mw-card item" onclick={() => go(h.id)}>
        <div class="t">{h.title}</div>
        <div class="meta">
          <span class="mw-tag">{h.kind}</span>
          {#each h.tags.slice(0, 3) as t}<span class="mw-tag">{t}</span>{/each}
        </div>
      </button>
    {/each}
  </div>
{:else}
  {#if tags.length}
    <div class="mw-section-bar">tags</div>
    <div class="tag-cloud">
      {#each tags as t (t.name)}
        <span class="mw-tag">{t.name} · {t.count}</span>
      {/each}
    </div>
  {/if}

  <div class="mw-section-bar">recent</div>
  {#if recents.length === 0}
    <div class="empty mw-mono">empty vault — tap + to add</div>
  {/if}
  <div class="grid">
    {#each recents as r (r.id)}
      <button class="mw-card item" onclick={() => go(r.id)}>
        <div class="t">{r.title}</div>
        {#if r.summary}<div class="s">{r.summary}</div>{/if}
        <div class="meta">
          <span class="mw-tag">{r.kind}</span>
          {#each r.tags.slice(0, 4) as t}<span class="mw-tag">{t}</span>{/each}
        </div>
      </button>
    {/each}
  </div>
{/if}

<style>
  .search { margin-bottom: 16px; }
  .grid { display: grid; gap: 8px; grid-template-columns: 1fr; }
  @media (min-width: 640px) { .grid { grid-template-columns: 1fr 1fr; } }
  @media (min-width: 1024px) { .grid { grid-template-columns: 1fr 1fr 1fr; } }
  .item {
    text-align: left;
    cursor: pointer;
    background: var(--mw-surface);
    color: var(--mw-text);
    width: 100%;
  }
  .t {
    font-family: var(--mw-font-mono);
    font-size: 13px;
    color: var(--mw-text);
    margin-bottom: 6px;
  }
  .s {
    font-size: 12px;
    color: var(--mw-text-muted);
    margin-bottom: 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .meta { display: flex; gap: 4px; flex-wrap: wrap; }
  .tag-cloud { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 16px; }
  .empty {
    color: var(--mw-text-muted);
    text-align: center;
    padding: 32px;
    font-size: 12px;
    border: 1px dashed var(--mw-border);
    border-radius: var(--mw-radius);
  }
</style>

<script lang="ts">
  import { searchText, type SearchHit } from '@my-wiki/core/search';
  import { navigate } from '../lib/router.js';

  let { q: initial = '' } = $props<{ q?: string }>();
  let q = $state(initial);
  let hits = $state<SearchHit[]>([]);

  let timer: ReturnType<typeof setTimeout> | null = null;
  $effect(() => {
    const query = q;
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => { hits = await searchText(query, 80); }, 120);
  });
</script>

<input class="mw-input" placeholder="search title, body, tags..." bind:value={q} autofocus />

<div class="mw-section-bar">
  {q.trim() ? `${hits.length} hit${hits.length === 1 ? '' : 's'}` : 'type to search'}
</div>

<div class="list">
  {#each hits as h (h.id)}
    <button class="mw-card item" onclick={() => navigate(`/entry/${h.id}`)}>
      <div class="t">{h.title}</div>
      <div class="meta">
        <span class="mw-tag">{h.kind}</span>
        {#each h.tags.slice(0, 4) as t}<span class="mw-tag">{t}</span>{/each}
      </div>
    </button>
  {/each}
</div>

<style>
  .list { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; }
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
    margin-bottom: 6px;
  }
  .meta { display: flex; gap: 4px; flex-wrap: wrap; }
</style>

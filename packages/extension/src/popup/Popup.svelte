<script lang="ts">
  import { ingest } from '@my-wiki/core/ingest';
  import { recentEntries } from '@my-wiki/core/storage';
  import type { Entry } from '@my-wiki/core/types';

  let dropping = $state(false);
  let busy = $state(false);
  let toast = $state<{ msg: string; ok: boolean } | null>(null);
  let title = $state('');
  let urlOrText = $state('');
  let recents = $state<Entry[]>([]);

  $effect(() => { void loadRecents(); });

  async function loadRecents() {
    recents = await recentEntries(5);
  }

  async function handleSave() {
    if (busy) return;
    busy = true;
    try {
      const value = urlOrText.trim();
      if (!value) throw new Error('Paste a link or note');
      const isUrl = /^https?:\/\//i.test(value);
      await ingest(
        isUrl ? { url: value } : { text: value, title: title || 'Untitled note' },
        { titleOverride: title.trim() || undefined },
      );
      flash('Saved + reindexed', true);
      title = '';
      urlOrText = '';
      await loadRecents();
    } catch (err) {
      flash((err as Error).message, false);
    } finally {
      busy = false;
    }
  }

  async function handleFiles(files: FileList | File[] | null) {
    if (!files || !files.length) return;
    busy = true;
    try {
      for (const f of Array.from(files)) {
        await ingest({ file: f, title: title.trim() || undefined });
      }
      flash(`Saved ${files.length} file${files.length === 1 ? '' : 's'}`, true);
      title = '';
      await loadRecents();
    } catch (err) {
      flash((err as Error).message, false);
    } finally {
      busy = false;
    }
  }

  function flash(msg: string, ok: boolean) {
    toast = { msg, ok };
    setTimeout(() => (toast = null), 2200);
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    dropping = true;
  }
  function onDragLeave() { dropping = false; }
  function onDrop(e: DragEvent) {
    e.preventDefault();
    dropping = false;
    void handleFiles(e.dataTransfer?.files ?? null);
  }

  async function captureCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) return flash('No active tab', false);
    urlOrText = tab.url;
    title = tab.title ?? '';
  }
</script>

<div class="popup">
  <header>
    <span class="logo">⬡ MY-WIKI</span>
    <button class="mw-button-ghost mw-button" onclick={captureCurrentTab} title="Use current tab">tab</button>
  </header>

  <div
    class="drop {dropping ? 'active' : ''}"
    ondragover={onDragOver}
    ondragleave={onDragLeave}
    ondrop={onDrop}
    role="region"
    aria-label="Drop zone"
  >
    <div class="mw-section-bar">drop anything</div>
    <input
      class="mw-input"
      placeholder="title (optional, auto-detected)"
      bind:value={title}
    />
    <textarea
      class="mw-textarea"
      rows="3"
      placeholder="paste link OR write a note..."
      bind:value={urlOrText}
    ></textarea>
    <input
      type="file"
      multiple
      onchange={(e) => handleFiles((e.currentTarget as HTMLInputElement).files)}
    />
  </div>

  <div class="actions">
    <button class="mw-button" onclick={handleSave} disabled={busy}>
      {busy ? 'saving…' : 'save'}
    </button>
    <button
      class="mw-button mw-button-ghost"
      onclick={() => chrome.runtime.openOptionsPage?.() ?? chrome.tabs.create({ url: 'src/sidepanel/sidepanel.html' })}
    >
      open vault
    </button>
  </div>

  {#if toast}
    <div class="toast {toast.ok ? 'ok' : 'err'}">{toast.msg}</div>
  {/if}

  {#if recents.length}
    <div class="recents">
      <div class="mw-section-bar">recent</div>
      {#each recents as r (r.id)}
        <div class="recent-item mw-card">
          <div class="r-title">{r.title}</div>
          <div class="r-meta">
            <span class="mw-tag">{r.kind}</span>
            {#each r.tags.slice(0, 2) as t}<span class="mw-tag">{t}</span>{/each}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .popup { display: flex; flex-direction: column; gap: 10px; }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px dashed var(--mw-border);
    padding-bottom: 8px;
  }
  .logo {
    font-family: var(--mw-font-mono);
    font-size: 12px;
    letter-spacing: 0.18em;
    color: var(--mw-accent);
  }
  .drop {
    display: flex;
    flex-direction: column;
    gap: 6px;
    border: 1px dashed var(--mw-border);
    border-radius: var(--mw-radius);
    padding: 10px;
    transition: border-color 120ms ease;
  }
  .drop.active { border-color: var(--mw-accent); border-style: solid; background: var(--mw-accent-dim); }
  .actions { display: flex; gap: 8px; }
  .actions :global(button) { flex: 1; }
  .toast {
    padding: 6px 10px;
    border-radius: var(--mw-radius-sm);
    font-family: var(--mw-font-mono);
    font-size: 11px;
    text-align: center;
  }
  .toast.ok { background: var(--mw-accent-dim); color: var(--mw-tag-text); border: 1px solid var(--mw-tag-border); }
  .toast.err { background: rgba(220, 80, 80, 0.15); color: #e88; border: 1px solid rgba(220, 80, 80, 0.4); }
  .recents { display: flex; flex-direction: column; gap: 6px; max-height: 160px; overflow: auto; }
  .recent-item { padding: 8px; }
  .r-title {
    font-family: var(--mw-font-mono);
    font-size: 11px;
    color: var(--mw-text);
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .r-meta { display: flex; gap: 4px; flex-wrap: wrap; }
</style>

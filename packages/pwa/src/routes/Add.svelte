<script lang="ts">
  import { ingest } from '@my-wiki/core/ingest';
  import { navigate } from '../lib/router.js';
  import { llmConfigStore } from '../lib/settings.js';
  import type { LLMConfig } from '@my-wiki/core/types';

  let { share } = $props<{ share?: { title?: string; text?: string; url?: string } }>();

  let title = $state(share?.title ?? '');
  let body = $state(share?.text ?? share?.url ?? '');
  let busy = $state(false);
  let error = $state('');
  let dropping = $state(false);

  async function save() {
    if (busy) return;
    busy = true;
    error = '';
    try {
      const value = body.trim();
      if (!value) throw new Error('Paste a link or write a note');
      const isUrl = /^https?:\/\//i.test(value);
      const llm = (await llmConfigStore.get()) as LLMConfig;
      const result = await ingest(
        isUrl ? { url: value } : { text: value, title: title || 'Untitled note' },
        { titleOverride: title.trim() || undefined, llm },
      );
      navigate(`/entry/${result.entry.id}`);
    } catch (err) {
      error = (err as Error).message;
    } finally {
      busy = false;
    }
  }

  async function handleFiles(files: FileList | File[] | null) {
    if (!files || !files.length) return;
    busy = true;
    try {
      const llm = (await llmConfigStore.get()) as LLMConfig;
      let lastId = '';
      for (const f of Array.from(files)) {
        const r = await ingest({ file: f, title: title.trim() || undefined }, { llm });
        lastId = r.entry.id;
      }
      navigate(`/entry/${lastId}`);
    } catch (err) {
      error = (err as Error).message;
    } finally {
      busy = false;
    }
  }

  function onDragOver(e: DragEvent) { e.preventDefault(); dropping = true; }
  function onDragLeave() { dropping = false; }
  function onDrop(e: DragEvent) {
    e.preventDefault();
    dropping = false;
    void handleFiles(e.dataTransfer?.files ?? null);
  }
</script>

<div class="mw-section-bar">add to vault</div>

<div
  class="drop {dropping ? 'active' : ''}"
  ondragover={onDragOver}
  ondragleave={onDragLeave}
  ondrop={onDrop}
  role="region"
  aria-label="Drop files here"
>
  <input class="mw-input" placeholder="title (optional)" bind:value={title} />
  <textarea
    class="mw-textarea"
    rows="6"
    placeholder="paste a link OR write a note..."
    bind:value={body}
  ></textarea>
  <label class="filepick">
    <input type="file" multiple onchange={(e) => handleFiles((e.currentTarget as HTMLInputElement).files)} />
    <span class="mw-button mw-button-ghost">choose files</span>
  </label>
</div>

{#if error}<div class="err mw-mono">{error}</div>{/if}

<button class="mw-button save" onclick={save} disabled={busy}>
  {busy ? 'saving…' : 'save & reindex'}
</button>

<style>
  .drop {
    display: flex;
    flex-direction: column;
    gap: 10px;
    border: 1px dashed var(--mw-border);
    border-radius: var(--mw-radius);
    padding: 14px;
    margin-bottom: 12px;
    transition: border-color 120ms ease, background 120ms ease;
  }
  .drop.active { border-color: var(--mw-accent); border-style: solid; background: var(--mw-accent-dim); }
  .filepick { position: relative; display: inline-block; }
  .filepick input[type='file'] {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  .save { width: 100%; }
  .err {
    color: #e88;
    background: rgba(220, 80, 80, 0.1);
    border: 1px solid rgba(220, 80, 80, 0.3);
    border-radius: var(--mw-radius-sm);
    padding: 8px;
    margin-bottom: 8px;
    font-size: 12px;
  }
</style>

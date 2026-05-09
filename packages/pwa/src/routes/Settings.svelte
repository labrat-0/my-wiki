<script lang="ts">
  import { llmConfigStore } from '../lib/settings.js';
  import { quotaStatus, requestPersistence } from '@my-wiki/core/storage';
  import { fullReindex } from '@my-wiki/core/index';
  import type { LLMConfig, LLMProvider } from '@my-wiki/core/types';

  let cfg = $state<LLMConfig>({ provider: 'none' });
  let saved = $state(false);
  let usage = $state<{ usage: number; quota: number; ratio: number; warning: boolean } | null>(null);

  $effect(() => { void boot(); });

  async function boot() {
    cfg = await llmConfigStore.get();
    usage = await quotaStatus();
  }

  async function save() {
    await llmConfigStore.set(cfg);
    saved = true;
    setTimeout(() => (saved = false), 1500);
  }

  async function reindex() {
    await fullReindex();
    saved = true;
    setTimeout(() => (saved = false), 1500);
  }

  async function persist() {
    await requestPersistence();
  }

  function fmt(b: number): string {
    if (b < 1024) return `${b} B`;
    if (b < 1024 ** 2) return `${(b / 1024).toFixed(1)} KB`;
    if (b < 1024 ** 3) return `${(b / 1024 ** 2).toFixed(1)} MB`;
    return `${(b / 1024 ** 3).toFixed(2)} GB`;
  }
</script>

<div class="mw-section-bar">storage</div>
<div class="row mw-card">
  {#if usage}
    <div>
      <div class="label">used</div>
      <div class="val mw-mono">{fmt(usage.usage)} / {fmt(usage.quota)}</div>
    </div>
    <div class="bar">
      <div class="fill" style:width={`${Math.min(100, usage.ratio * 100)}%`} class:warn={usage.warning}></div>
    </div>
    <button class="mw-button mw-button-ghost" onclick={persist}>request persistent</button>
  {/if}
</div>

<div class="mw-section-bar">llm enrichment (optional)</div>
<div class="form">
  <label>
    <span>provider</span>
    <select class="mw-input" bind:value={cfg.provider}>
      <option value="none">none (rules only)</option>
      <option value="ollama">ollama (local)</option>
      <option value="openai">openai</option>
      <option value="anthropic">anthropic</option>
    </select>
  </label>
  {#if cfg.provider !== 'none'}
    <label>
      <span>endpoint</span>
      <input
        class="mw-input"
        placeholder={cfg.provider === 'ollama' ? 'http://localhost:11434' : '(default)'}
        bind:value={cfg.endpoint}
      />
    </label>
    {#if cfg.provider !== 'ollama'}
      <label>
        <span>api key</span>
        <input class="mw-input" type="password" bind:value={cfg.apiKey} />
      </label>
    {/if}
    <label>
      <span>model</span>
      <input class="mw-input" placeholder="(default for provider)" bind:value={cfg.model} />
    </label>
  {/if}
  <button class="mw-button" onclick={save}>save settings</button>
</div>

<div class="mw-section-bar">index</div>
<div class="row mw-card">
  <button class="mw-button mw-button-ghost" onclick={reindex}>rebuild search index</button>
</div>

{#if saved}<div class="toast">saved ✓</div>{/if}

<style>
  .form { display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
  .form label { display: flex; flex-direction: column; gap: 4px; }
  .form span {
    font-family: var(--mw-font-mono);
    font-size: 11px;
    text-transform: uppercase;
    color: var(--mw-text-muted);
    letter-spacing: 0.1em;
  }
  .row { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
  .label { font-family: var(--mw-font-mono); font-size: 10px; text-transform: uppercase; color: var(--mw-text-muted); letter-spacing: 0.12em; }
  .val { font-size: 12px; color: var(--mw-text); }
  .bar { height: 6px; background: var(--mw-surface-2); border-radius: 3px; overflow: hidden; }
  .fill { height: 100%; background: var(--mw-accent); transition: width 200ms; }
  .fill.warn { background: #e88; }
  .toast {
    position: fixed;
    bottom: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--mw-accent-dim);
    border: 1px solid var(--mw-accent);
    border-radius: var(--mw-radius);
    color: var(--mw-tag-text);
    padding: 8px 16px;
    font-family: var(--mw-font-mono);
    font-size: 11px;
  }
</style>

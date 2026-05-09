<script lang="ts">
  import { getRoute, onRouteChange, navigate, type Route } from './lib/router.js';
  import { fullReindex } from '@my-wiki/core/index';
  import Home from './routes/Home.svelte';
  import Add from './routes/Add.svelte';
  import EntryView from './routes/EntryView.svelte';
  import Search from './routes/Search.svelte';
  import Settings from './routes/Settings.svelte';

  let route = $state<Route>(getRoute());
  let ready = $state(false);

  $effect(() => {
    void (async () => {
      await fullReindex();
      ready = true;
    })();
    return onRouteChange(() => (route = getRoute()));
  });
</script>

<header class="topbar">
  <button class="logo" onclick={() => navigate('/')}>⬡ MY-WIKI</button>
  <div class="spacer"></div>
  <button class="mw-button mw-button-ghost" onclick={() => navigate('/settings')} aria-label="Settings">⚙</button>
</header>

<main>
  {#if !ready}
    <div class="placeholder mw-mono">indexing…</div>
  {:else if route.name === 'home'}
    <Home />
  {:else if route.name === 'add'}
    <Add share={route.share} />
  {:else if route.name === 'entry'}
    <EntryView id={route.id} />
  {:else if route.name === 'search'}
    <Search q={route.q ?? ''} />
  {:else if route.name === 'settings'}
    <Settings />
  {/if}
</main>

<nav class="tabbar">
  <button class:active={route.name === 'home'} onclick={() => navigate('/')}>
    <span>contents</span>
  </button>
  <button class:active={route.name === 'add'} onclick={() => navigate('/add')}>
    <span>+</span>
  </button>
  <button class:active={route.name === 'search'} onclick={() => navigate('/search')}>
    <span>search</span>
  </button>
</nav>

<style>
  .topbar {
    display: flex;
    align-items: center;
    border-bottom: 1px dashed var(--mw-border);
    padding-bottom: 10px;
    margin-bottom: 14px;
  }
  .logo {
    background: none;
    border: none;
    color: var(--mw-accent);
    font-family: var(--mw-font-mono);
    font-size: 13px;
    letter-spacing: 0.18em;
    cursor: pointer;
    padding: 0;
  }
  .spacer { flex: 1; }
  main { flex: 1; overflow-y: auto; }
  .placeholder {
    color: var(--mw-text-muted);
    font-size: 12px;
    padding: 24px;
    text-align: center;
    border: 1px dashed var(--mw-border);
    border-radius: var(--mw-radius);
  }
  .tabbar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    background: var(--mw-surface);
    border-top: 1px dashed var(--mw-border);
    padding: 8px env(safe-area-inset-right) calc(8px + env(safe-area-inset-bottom)) env(safe-area-inset-left);
  }
  .tabbar button {
    flex: 1;
    background: none;
    border: none;
    color: var(--mw-text-muted);
    font-family: var(--mw-font-mono);
    font-size: 11px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    padding: 10px;
    cursor: pointer;
  }
  .tabbar button.active { color: var(--mw-accent); }
  @media (min-width: 768px) {
    .tabbar { display: none; }
  }
</style>

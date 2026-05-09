type Listener = (path: string) => void;
const listeners = new Set<Listener>();

export type Route =
  | { name: 'home' }
  | { name: 'add'; share?: { title?: string; text?: string; url?: string } }
  | { name: 'entry'; id: string }
  | { name: 'search'; q?: string }
  | { name: 'settings' };

export function getRoute(): Route {
  const url = new URL(window.location.href);
  const hash = url.hash.replace(/^#\/?/, '');
  if (url.searchParams.get('share') === '1') {
    return {
      name: 'add',
      share: {
        title: url.searchParams.get('title') ?? undefined,
        text: url.searchParams.get('text') ?? undefined,
        url: url.searchParams.get('url') ?? undefined,
      },
    };
  }
  if (!hash || hash === '/') return { name: 'home' };
  if (hash === 'add') return { name: 'add' };
  if (hash === 'settings') return { name: 'settings' };
  if (hash.startsWith('entry/')) return { name: 'entry', id: hash.slice('entry/'.length) };
  if (hash.startsWith('search')) {
    const q = new URLSearchParams(hash.split('?')[1] ?? '').get('q') ?? '';
    return { name: 'search', q };
  }
  return { name: 'home' };
}

export function navigate(path: string): void {
  window.location.hash = path.startsWith('/') ? path : `/${path}`;
}

window.addEventListener('hashchange', () => {
  for (const fn of listeners) fn(window.location.hash);
});

export function onRouteChange(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

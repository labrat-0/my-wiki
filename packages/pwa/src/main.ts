import { mount } from 'svelte';
import '@my-wiki/core/theme.css';
import './app.css';
import App from './App.svelte';

mount(App, { target: document.getElementById('app')! });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('[my-wiki] sw register failed', err));
  });
}

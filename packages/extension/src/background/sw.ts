/// <reference types="chrome" />

import { ingest } from '@my-wiki/core/ingest';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'mw-save-link',
    title: 'my-wiki: save link',
    contexts: ['link'],
  });
  chrome.contextMenus.create({
    id: 'mw-save-page',
    title: 'my-wiki: save this page',
    contexts: ['page'],
  });
  chrome.contextMenus.create({
    id: 'mw-save-image',
    title: 'my-wiki: save image',
    contexts: ['image'],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  try {
    if (info.menuItemId === 'mw-save-link' && info.linkUrl) {
      await ingest({ url: info.linkUrl });
    } else if (info.menuItemId === 'mw-save-page' && tab?.url) {
      await ingest({ url: tab.url });
    } else if (info.menuItemId === 'mw-save-image' && info.srcUrl) {
      const res = await fetch(info.srcUrl);
      const blob = await res.blob();
      const filename = info.srcUrl.split('/').pop()?.split('?')[0] ?? 'image';
      const file = new File([blob], filename, { type: blob.type });
      await ingest({ file });
    }
    notify('Saved to my-wiki');
  } catch (err) {
    console.error('[my-wiki] context save failed', err);
    notify('Save failed — check console');
  }
});

if (chrome.sidePanel?.setPanelBehavior) {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
}

function notify(message: string): void {
  chrome.action.setBadgeText({ text: '✓' });
  chrome.action.setBadgeBackgroundColor({ color: '#5b8dee' });
  setTimeout(() => chrome.action.setBadgeText({ text: '' }), 1500);
  console.info('[my-wiki]', message);
}

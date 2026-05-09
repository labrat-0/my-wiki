/// <reference types="chrome" />

interface GrabRequest {
  type: 'mw:grab-page';
}
interface GrabResponse {
  url: string;
  title: string;
  selection?: string;
}

chrome.runtime.onMessage.addListener((msg: GrabRequest, _sender, sendResponse) => {
  if (msg?.type !== 'mw:grab-page') return;
  const selection = window.getSelection()?.toString().trim();
  const response: GrabResponse = {
    url: window.location.href,
    title: document.title,
    selection: selection || undefined,
  };
  sendResponse(response);
});

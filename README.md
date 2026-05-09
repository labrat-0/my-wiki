# my-wiki

> Personal knowledge ingestion — browser extension + PWA. Drop links, files, images, videos. Auto-tagged, auto-organized, fully offline. Zero server, zero account.

A local-first knowledge vault that lives in your browser. Pinch a thought, snip an article, drag a PDF — `my-wiki` ingests, parses, tags, and indexes it into your personal wiki. All data stays on your device in IndexedDB.

Inspired by Andrej Karpathy's wiki-llm pattern: pre-compute structure on ingest rather than re-deriving on every query.

## Targets

- **Chrome / Firefox extension** (Manifest V3) — popup for quick capture, side panel for browsing your vault
- **Progressive Web App** — mobile-first, installable to home screen, share-target enabled

## Packages

| Package | Role |
|---|---|
| `packages/core` | Storage, ingestion, tagging, search — shared across both targets |
| `packages/extension` | Chrome + Firefox extension (popup + sidepanel + background) |
| `packages/pwa` | Standalone web app (mobile/tablet) |

## Stack

- **Svelte 5** + **Vite** + **TypeScript**
- **Dexie** for IndexedDB
- **MiniSearch** for client-side full-text search
- **Mozilla Readability** for article extraction
- **pdf.js / mammoth / sheetjs / papaparse** for file parsing (lazy-loaded)

## What Gets Stored

| Source | Strategy |
|---|---|
| Article URL | Readability → `.md` text + URL + cached hero image |
| PDF / DOCX / PPTX | Parsed text → `.md` + original blob |
| CSV / XLSX | Parsed table → `.md` + original blob |
| Image | Blob in IndexedDB + auto-tags |
| Video URL (YT/Vimeo) | URL + metadata + thumbnail (no download) |
| `.md` / `.txt` | Native, stored as-is |

## Tagging

- **Rules tier** (always on) — domain clusters, file-type tags, keyword extraction
- **LLM tier** (optional, user-supplied API key) — Ollama / OpenAI / Anthropic for richer summaries, entity extraction, cross-linking

## Develop

```bash
pnpm install
pnpm dev:extension      # build extension, load unpacked into Chrome/Firefox
pnpm dev:pwa            # serve PWA at http://localhost:5173
pnpm build              # build all packages
```

### Load extension

**Chrome:** `chrome://extensions` → Developer mode → Load unpacked → `packages/extension/dist`

**Firefox:** `about:debugging` → This Firefox → Load Temporary Add-on → `packages/extension/dist/manifest.json`

### Install PWA

Open the served URL on your phone → browser menu → Install / Add to Home Screen. Share sheet integration via Web Share Target API.

## Status

**v1 in progress.** Capture + ingest + tag + store + search bar + wiki home + auto-reindex. Chat search lands in v1.1.

## License

MIT — by [labrat](https://ratlabs.tech)

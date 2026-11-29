<div align="center">

<a href="https://ratlabs.tech"><img src="https://raw.githubusercontent.com/labrat-0/my-wiki/main/.github/ratlabs-banner.svg?v=202611290837" alt="RatLabs · my-wiki" width="100%"></a>

![typescript](https://img.shields.io/badge/typescript-extension-24283b?style=for-the-badge&labelColor=1a1b26&color=24283b&logo=typescript&logoColor=7aa2f7)
![wiki](https://img.shields.io/badge/wiki-on_the_go-24283b?style=for-the-badge&labelColor=1a1b26&color=24283b)
[![ratlabs](https://img.shields.io/badge/ratlabs-lab-24283b?style=for-the-badge&labelColor=1a1b26&color=24283b)](https://ratlabs.tech)

</div>

<p align="center">
  <img src=".github/assets/logo.png" alt="my-wiki" width="180" />
</p>

<h1 align="center">my-wiki</h1>

<p align="center">
  <strong>Your personal knowledge vault, in your browser, on your phone, fully local.</strong>
</p>

<p align="center">
  Drop a link. Drop a PDF. Drop a thought. Auto-tagged, auto-organized, fully offline. Zero server. Zero account. Zero subscription.
</p>

<p align="center">
  <a href="https://ratlabs.tech"><img src="https://img.shields.io/badge/by-ratlabs.tech-5b8dee?style=flat-square&labelColor=111111" alt="by ratlabs" /></a>
  <img src="https://img.shields.io/badge/svelte-5-FF3E00?style=flat-square&logo=svelte&logoColor=white&labelColor=111111" alt="Svelte 5" />
  <img src="https://img.shields.io/badge/vite-5-646CFF?style=flat-square&logo=vite&logoColor=white&labelColor=111111" alt="Vite 5" />
  <img src="https://img.shields.io/badge/manifest-v3-4285F4?style=flat-square&logo=googlechrome&logoColor=white&labelColor=111111" alt="MV3" />
  <img src="https://img.shields.io/badge/storage-IndexedDB-orange?style=flat-square&labelColor=111111" alt="IndexedDB" />
  <img src="https://img.shields.io/badge/license-MIT-888?style=flat-square&labelColor=111111" alt="MIT" />
</p>

---

## What it is

`my-wiki` is a **Chrome / Firefox extension + mobile-first PWA** for capturing knowledge as you encounter it. Reading on your phone? Hit share → my-wiki. Reading on your laptop? Right-click → save. Got a PDF or a CSV or a video link? Drop it in.

It runs the article through Mozilla Readability, parses files (PDF, DOCX, PPTX, XLSX, CSV, MD), auto-tags everything, indexes it for instant search, and gives you a wiki home page that grows with you.

Inspired by Andrej Karpathy's [wiki-llm](https://github.com/karpathy/wikipedia-llm) pattern: pre-compute the structured wiki **once on ingest**, instead of re-deriving it on every query. The lighter, browser-native sibling of [`RatVault`](https://github.com/labrat-0/RatVault), same idea, no Python backend, no LAN setup, no Termux.

---

## Why

- **Mobile-first.** Saves on your phone with one tap via the system share sheet.
- **Local-only.** Everything lives in IndexedDB. Your data does not leave the device.
- **Zero infrastructure.** No server. No account. No vendor lock-in.
- **Smart by default.** Rules-tier auto-tagging works out of the box, domain clustering, keyword extraction, file-type detection.
- **Smarter when you want.** Plug in an Ollama / OpenAI / Anthropic key for richer summaries, entity extraction, and cross-linking.
- **Browser-native.** Lives where you read, popup for capture, side panel for browsing, PWA for the full experience.

---

## What you can drop into it

| Type | Stored as | How |
|---|---|---|
| Article URL | `.md` text + URL + cached hero image | Mozilla Readability |
| YouTube / Vimeo | URL + thumbnail + embed | Provider parsers |
| PDF | Extracted text → `.md` + original blob | `pdf.js` |
| DOCX | Markdown + original blob | `mammoth` |
| PPTX | Slide text + original blob | `jszip` |
| XLSX | Tables → `.md` + original blob | `sheetjs` |
| CSV | Table → `.md` + original blob | native parse |
| Image | Blob in IndexedDB + auto-tags | Web APIs |
| `.md` / `.txt` | Native, as-is | direct |
| Quick note | Plain markdown | typed into popup |

All files are stored locally. Your phone, your data.

---

## How it auto-organizes

Two tiers, both running on the same `core` engine:

**Rules tier**: always on, no config:
- Domain clustering (`youtube.com` → `video`, `arxiv.org` → `research`, `github.com` → `code`)
- File-type tagging (`type:pdf`, `type:image`, `type:article`)
- Keyword extraction from title + body

**LLM tier**: optional, opt-in via Settings → bring your own key:
- Provider: **Ollama** (local), **OpenAI**, or **Anthropic**
- Generates 1–2 sentence summaries
- Pulls richer topical tags
- Will power chat search in v1.1

Auto-reindex fires on every save, your wiki home and search index update instantly.

---

## Architecture

```
my-wiki/
├── packages/
│   ├── core/          ← Storage (Dexie), Ingest (Readability/pdf.js/mammoth/...),
│   │                    Tagging (rules + llm), Search (MiniSearch), Reindex, theme
│   ├── extension/     ← Chrome MV3 + Firefox MV3, popup, side panel, background SW
│   └── pwa/           ← Mobile-first SPA, Home, Add, Entry, Search, Settings
└── pnpm-workspace.yaml
```

One `core` library, two delivery surfaces. Same IndexedDB schema. A save from your phone shows up in your laptop extension's side panel.

---

## Quick start

Requires Node ≥ 20 and pnpm ≥ 9.

```bash
pnpm install

pnpm dev:pwa              # http://localhost:5173, open on phone over LAN
pnpm dev:extension        # builds to packages/extension/dist
pnpm build                # build all packages
pnpm typecheck            # type-check the workspace
```

### Load the extension

**Chrome / Edge / Brave:**
1. `chrome://extensions` → Developer mode
2. **Load unpacked** → `packages/extension/dist`
3. Pin the icon. Click for popup. Right-click any page for context menu.

**Firefox:**
1. `pnpm --filter @my-wiki/extension build:firefox`
2. `about:debugging#/runtime/this-firefox`
3. **Load Temporary Add-on** → `packages/extension/dist-firefox/manifest.json`

### Install the PWA on your phone

1. `pnpm dev:pwa`, note the LAN URL (`http://<your-lan-ip>:5173`)
2. Open it on your phone's browser
3. Browser menu → **Install** / **Add to Home Screen**
4. The Web Share Target API is wired, share any link from any app to **my-wiki**

---

## Project status

**v1, in progress.** Capture, ingest, tag, store, text search, wiki home, auto-reindex.
**v1.1**: chat search across the whole vault using your LLM key.
**v1.2**: image OCR, video transcription.

---

## More from labrat

- 🌐 **[ratlabs.tech](https://ratlabs.tech)**: the lab. Tools, scrapers, products built in public.
- 📦 **[RatVault](https://github.com/labrat-0/RatVault)**: the heavyweight knowledge wiki this distills from.
- 🔗 **[LinkNest](https://ratlabs.tech)** · **[QRNest](https://ratlabs.tech)** · **[ScanNest](https://ratlabs.tech)**: sister extensions in the Nest family.
- 💊 **[RxRadar](https://ratlabs.tech/rxradar)**: semantic search across US healthcare data.
- 🐦 **[@shiftmick](https://x.com/shiftmick)**: building the weird stuff in public.

---

## License

MIT, do whatever, just don't blame me when your IndexedDB fills up.

---

<p align="center">
  <sub>built with coffee by <a href="https://ratlabs.tech"><strong>labrat</strong></a> · <a href="https://ratlabs.tech">ratlabs.tech</a></sub>
</p>

---

<div align="center">

<a href="https://github.com/labrat-0"><img src="https://raw.githubusercontent.com/labrat-0/my-wiki/main/.github/ratlabs-footer.svg?v=202611290837" alt="If anyone can show me I am wrong, I will gladly change. Marcus Aurelius" width="100%"></a>

<sub>Built by <a href="https://github.com/labrat-0">Mick Donahue</a> at <a href="https://ratlabs.tech">RatLabs</a> · <a href="https://mickdonahue.io">write-ups</a></sub>

</div>

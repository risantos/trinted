# Trinted — Claude context

## What this project is

A Chrome Manifest V3 browser extension built with [WXT](https://wxt.dev/) (v0.20). It augments Vinted catalog pages with four features: item ignoring, price tracking, filter presets, and anti-filters (brand/seller blocking). All UI is injected into Vinted's DOM by a content script; there is no backend.

## Tech stack

- **WXT** — extension build tooling (entry point conventions, HMR, manifest generation)
- **Vanilla JS** — no framework; no TypeScript (plain `.js` throughout)
- **Chrome Storage API** (`chrome.storage.local`) — sole persistence layer
- **Chrome MV3** — service worker background, content script, popup + options pages

## Architecture

### Content script orchestration (`entrypoints/content/index.js`)

The content script loads **all storage state once at startup** into a shared in-memory `cache` object (a plain JS object with Maps). This avoids async storage reads inside the per-card processing hot path.

`chrome.storage.onChanged` keeps the cache fresh when the popup or options page make writes. A `MutationObserver` (`observer.js`) picks up cards added by infinite scroll and feeds them into the same `processCard()` pipeline.

SPA navigation is handled by patching `history.pushState` — Vinted uses React Router so `chrome.webNavigation` events don't fire on client-side route changes. WXT's `ctx.onInvalidated()` is used to tear down the observer and restore the original `pushState` on invalidation.

### Card processing pipeline

```mermaid
processCard(cardEl, cache)
  → extract(cardEl)             # extractor.js — returns structured item data or null
  → isBlocked()                 # anti-filter.js — check brand/seller rules
  → applyIgnore()               # ignore.js — hide or dim
  → checkPriceChange()          # price-tracker.js — badge + storage update
  → attachItemMenu()            # item-menu.js — hover overlay
```

Cards are marked with `data-trinted-processed` immediately on entry to prevent double-processing from concurrent observer callbacks.

### Storage layout (`src/storage/`)

Each feature has its own module exposing named async functions. All modules talk directly to `chrome.storage.local` keyed by constants from `src/constants.js`. The `index.js` re-exports everything.

| Key | Shape |
| --- | --- |
| `TRINTED_SETTINGS` | `{ ignoreMode, markColor, priceDropColor, priceRiseColor, antiFilterMode, showItemMenu }` |
| `TRINTED_IGNORED_ITEMS` | `{ [id]: { id, title, url, imageUrl, seller, brand, ignoredAt } }` |
| `TRINTED_TRACKED_ITEMS` | `{ [id]: { id, title, url, imageUrl, seller, brand, priceHistory: [{price, seenAt}] } }` |
| `TRINTED_FILTER_PRESETS` | `{ [uuid]: { id, name, params, createdAt } }` |
| `TRINTED_ANTI_FILTERS` | `{ brands: [{value, matchType}], sellers: [{value, matchType}] }` |

Price history is capped at 50 entries per item.

### DOM selectors

Vinted's class names are generated/hashed, so `src/constants.js` uses `data-testid` attributes as primary selectors with class-based fallbacks. These may need updating if Vinted changes their markup.

## Project structure

```md
trinted/
├── entrypoints/
│   ├── background.js
│   ├── content/
│   │   ├── index.js            # Entry point + orchestrator
│   │   ├── extractor.js
│   │   ├── observer.js
│   │   ├── features/
│   │   │   ├── anti-filter.js
│   │   │   ├── filter-presets.js
│   │   │   ├── ignore.js
│   │   │   └── price-tracker.js
│   │   └── ui/
│   │       ├── item-menu.js
│   │       ├── price-badge.js
│   │       └── styles.css
│   ├── options/
│   │   ├── index.html
│   │   ├── options.css
│   │   └── options.js
│   └── popup/
│       ├── index.html
│       ├── popup.css
│       └── popup.js
├── src/
│   ├── constants.js
│   ├── storage/
│   │   ├── index.js
│   │   ├── anti-filters.js
│   │   ├── filter-presets.js
│   │   ├── ignored-items.js
│   │   ├── settings.js
│   │   └── tracked-items.js
│   └── utils/
│       ├── format.js
│       └── url.js
├── public/icon/
├── wxt.config.js
└── package.json
```

## Dev commands

```bash
npm run dev     # HMR dev build
npm run build   # production build → .output/chrome-mv3/
npm run zip     # production build + zip for store submission
```

## Key constraints

- **No TypeScript** — keep everything as plain `.js`.
- **No framework** — vanilla DOM manipulation only.
- **No external runtime dependencies** — WXT is a dev dependency only.
- Vinted DOM selectors live exclusively in `src/constants.js`; update them there when Vinted changes markup.
- Never add `page`, `ref`, or UTM params to filter presets — they are stripped in `PRESET_EXCLUDED_PARAMS`.

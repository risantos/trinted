import './ui/styles.css';
import { browser } from 'wxt/browser';
import { SELECTORS, PROCESSED_ATTR, DEFAULT_SETTINGS, DEFAULT_ANTI_FILTERS, STORAGE_KEYS } from '../../src/constants';
import { isCatalogPage, isItemPage } from '../../src/utils/url';
import { extract } from './extractor';
import { createCatalogObserver } from './observer';
import { applyIgnore } from './features/ignore';
import { isBlocked, applyAntiFilter } from './features/anti-filter';
import { checkPriceChange } from './features/price-tracker';
import { injectPresetBar, removePresetBar } from './features/filter-presets';
import { attachItemMenu } from './ui/item-menu';
import type { AntiFiltersModel, ContentCache, FilterPresetModel } from '../../src/types';

export default defineContentScript({
  matches: ['https://*.vinted.pt/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'manifest',

  async main(ctx) {
    // Load all state once at startup into a shared in-memory cache.
    // This avoids async storage reads inside the per-card hot path.
    const cache = await loadCache();

    // Watch for storage changes from popup/options so the cache stays fresh
    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes[STORAGE_KEYS.SETTINGS]) cache.settings = { ...DEFAULT_SETTINGS, ...(changes[STORAGE_KEYS.SETTINGS].newValue ?? {}) };
      if (changes[STORAGE_KEYS.IGNORED_ITEMS]) cache.ignoredItems = new Map(Object.entries(changes[STORAGE_KEYS.IGNORED_ITEMS].newValue ?? {}));
      if (changes[STORAGE_KEYS.TRACKED_ITEMS]) cache.trackedItems = new Map(Object.entries(changes[STORAGE_KEYS.TRACKED_ITEMS].newValue ?? {}));
      if (changes[STORAGE_KEYS.FILTER_PRESETS]) {
        cache.filterPresets = (changes[STORAGE_KEYS.FILTER_PRESETS].newValue ?? {}) as Record<string, FilterPresetModel>;
        if (isCatalogPage(location.href)) injectPresetBar(cache.filterPresets, SELECTORS.CATALOG_CONTAINER);
      }
      if (changes[STORAGE_KEYS.ANTI_FILTERS]) cache.antiFilters = (changes[STORAGE_KEYS.ANTI_FILTERS].newValue ?? DEFAULT_ANTI_FILTERS) as AntiFiltersModel;
    });

    // Respond to messages from the popup
    browser.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
      handleMessage(message, cache, sendResponse);
      return true;
    });

    // Handle re-process requests emitted by the item menu after an action
    document.addEventListener('trinted:reprocess', e => {
      const card = (e.target as Element).closest(`[${PROCESSED_ATTR}]`);
      if (card) {
        card.removeAttribute(PROCESSED_ATTR);
        processCard(card, cache);
      }
    });

    const run = () => {
      processExistingCards(cache);
      const disconnect = createCatalogObserver(cards => cards.forEach(c => processCard(c, cache)));

      if (isCatalogPage(location.href)) {
        injectPresetBar(cache.filterPresets, SELECTORS.CATALOG_CONTAINER);
      }

      ctx.onInvalidated(() => {
        disconnect();
        removePresetBar();
      });
    };

    run();

    // Handle SPA navigation (Vinted uses React Router — URL changes without full reload)
    watchNavigation(ctx, () => {
      removePresetBar();
      run();
    });
  },
});

// ── Helpers ────────────────────────────────────────────────────────────────

async function loadCache(): Promise<ContentCache> {
  const result = await browser.storage.local.get([
    STORAGE_KEYS.SETTINGS,
    STORAGE_KEYS.IGNORED_ITEMS,
    STORAGE_KEYS.TRACKED_ITEMS,
    STORAGE_KEYS.FILTER_PRESETS,
    STORAGE_KEYS.ANTI_FILTERS,
  ]);

  return {
    settings: { ...DEFAULT_SETTINGS, ...(result[STORAGE_KEYS.SETTINGS] ?? {}) },
    ignoredItems: new Map(Object.entries(result[STORAGE_KEYS.IGNORED_ITEMS] ?? {})),
    trackedItems: new Map(Object.entries(result[STORAGE_KEYS.TRACKED_ITEMS] ?? {})),
    filterPresets: (result[STORAGE_KEYS.FILTER_PRESETS] ?? {}) as Record<string, FilterPresetModel>,
    antiFilters: (result[STORAGE_KEYS.ANTI_FILTERS] ?? DEFAULT_ANTI_FILTERS) as AntiFiltersModel,
  };
}

function processExistingCards(cache: ContentCache): void {
  const cards = document.querySelectorAll(`${SELECTORS.ITEM_CARD}:not([${PROCESSED_ATTR}])`);
  cards.forEach(card => processCard(card, cache));
}

function processCard(cardEl: Element, cache: ContentCache): void {
  // Mark immediately to prevent double-processing from concurrent observer callbacks
  cardEl.setAttribute(PROCESSED_ATTR, 'true');

  const data = extract(cardEl);
  if (!data) return;

  // Anti-filter check runs first — no point attaching menus to blocked cards
  if (isBlocked(data, cache.antiFilters)) {
    applyAntiFilter(cardEl, cache.settings.antiFilterMode);
    return;
  }

  if (cache.ignoredItems.has(data.id)) {
    applyIgnore(cardEl, cache.settings.ignoreMode);
    return;
  }

  checkPriceChange(cardEl, data, cache.trackedItems, cache.settings);
  attachItemMenu(cardEl, data, cache);
}

function watchNavigation(ctx: { onInvalidated: (fn: () => void) => void }, onNavigate: () => void): void {
  const orig = history.pushState.bind(history);
  history.pushState = function (...args: Parameters<typeof history.pushState>) {
    orig(...args);
    onNavigate();
  };

  const onPop = () => onNavigate();
  window.addEventListener('popstate', onPop);

  ctx.onInvalidated(() => {
    history.pushState = orig;
    window.removeEventListener('popstate', onPop);
  });
}

function handleMessage(
  message: unknown,
  _cache: ContentCache,
  sendResponse: (response: unknown) => void,
): void {
  if (typeof message !== 'object' || message === null) { sendResponse(null); return; }
  const msg = message as { type: string };

  if (msg.type === 'GET_PAGE_CONTEXT') {
    const onItem = isItemPage(location.href);
    if (!onItem) {
      sendResponse({ page: 'catalog' });
      return;
    }

    const itemSection = document.querySelector('[data-testid="item-page"], main, #item-page');
    const data = itemSection ? extract(itemSection) : null;
    sendResponse({ page: 'item', item: data });
    return;
  }

  sendResponse(null);
}

import './ui/styles.css';
import { browser } from 'wxt/browser';
import { SELECTORS, DEFAULT_SETTINGS, DEFAULT_ANTI_FILTERS, DEFAULT_BRAND_RATINGS, STORAGE_KEYS } from '../../src/constants';
import { isCatalogPage, isItemPage } from '../../src/utils/url';
import { extract } from './extractor';
import { createCatalogObserver } from './observer';
import { isBlocked } from './features/anti-filter';
import { addBrandRule } from '../../src/storage/index';
import { checkPriceChange } from './features/price-tracker';
import { attachBrandRatingBar } from './features/brand-rating';
import { injectPresetBar, removePresetBar } from './features/filter-presets';
import { attachItemMenu, attachIgnoreButton } from './ui/item-menu';
import { StyleInjector } from './ui/style-injector';
import { CardOverlay } from './ui/card-overlay';
import type { AntiFiltersModel, BrandRatingsModel, ContentCache, FilterPresetModel } from '../../src/types';

export default defineContentScript({
  matches: ['https://*.vinted.pt/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'manifest',

  async main(ctx) {
    const cache = await loadCache();
    const processedElements = new WeakSet<Element>();
    const styles = new StyleInjector();
    const overlay = new CardOverlay();

    for (const id of cache.ignoredItems.keys()) styles.setIgnored(id);

    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes[STORAGE_KEYS.SETTINGS]) cache.settings = { ...DEFAULT_SETTINGS, ...(changes[STORAGE_KEYS.SETTINGS].newValue ?? {}) };
      if (changes[STORAGE_KEYS.IGNORED_ITEMS]) {
        cache.ignoredItems = new Map(Object.entries(changes[STORAGE_KEYS.IGNORED_ITEMS].newValue ?? {}));
        for (const id of cache.ignoredItems.keys()) styles.setIgnored(id);
      }
      if (changes[STORAGE_KEYS.TRACKED_ITEMS]) cache.trackedItems = new Map(Object.entries(changes[STORAGE_KEYS.TRACKED_ITEMS].newValue ?? {}));
      if (changes[STORAGE_KEYS.BRAND_RATINGS]) cache.brandRatings = (changes[STORAGE_KEYS.BRAND_RATINGS].newValue ?? DEFAULT_BRAND_RATINGS) as BrandRatingsModel;
      if (changes[STORAGE_KEYS.FILTER_PRESETS]) {
        cache.filterPresets = (changes[STORAGE_KEYS.FILTER_PRESETS].newValue ?? {}) as Record<string, FilterPresetModel>;
        if (isCatalogPage(location.href)) injectPresetBar(cache.filterPresets, SELECTORS.CATALOG_CONTAINER);
      }
      if (changes[STORAGE_KEYS.ANTI_FILTERS]) cache.antiFilters = (changes[STORAGE_KEYS.ANTI_FILTERS].newValue ?? DEFAULT_ANTI_FILTERS) as AntiFiltersModel;
    });

    browser.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
      handleMessage(message, cache, sendResponse);
      return true;
    });

    document.addEventListener('trinted:reprocess', e => {
      const card = (e.target as Element).closest(SELECTORS.ITEM_CARD);
      if (card) {
        processedElements.delete(card);
        processCard(card, processedElements, cache, styles, overlay);
      }
    });

    const run = () => {
      processExistingCards(processedElements, cache, styles, overlay);
      const disconnect = createCatalogObserver(cards =>
        cards.forEach(c => processCard(c, processedElements, cache, styles, overlay))
      );

      // Re-sync slot positions after layout settles — image loading causes cards
      // to shift after document_idle, and initial getBoundingClientRect() may be zero
      // for cards not yet painted. Two passes cover slow and fast connections.
      setTimeout(() => overlay.updatePositions(), 300);
      setTimeout(() => overlay.updatePositions(), 1200);

      if (isCatalogPage(location.href)) {
        injectPresetBar(cache.filterPresets, SELECTORS.CATALOG_CONTAINER);
      }

      ctx.onInvalidated(() => {
        disconnect();
        removePresetBar();
        overlay.teardown();
      });
    };

    run();
    watchNavigation(ctx, () => { removePresetBar(); run(); });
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
    STORAGE_KEYS.BRAND_RATINGS,
  ]);

  return {
    settings: { ...DEFAULT_SETTINGS, ...(result[STORAGE_KEYS.SETTINGS] ?? {}) },
    ignoredItems: new Map(Object.entries(result[STORAGE_KEYS.IGNORED_ITEMS] ?? {})),
    trackedItems: new Map(Object.entries(result[STORAGE_KEYS.TRACKED_ITEMS] ?? {})),
    filterPresets: (result[STORAGE_KEYS.FILTER_PRESETS] ?? {}) as Record<string, FilterPresetModel>,
    antiFilters: (result[STORAGE_KEYS.ANTI_FILTERS] ?? DEFAULT_ANTI_FILTERS) as AntiFiltersModel,
    brandRatings: (result[STORAGE_KEYS.BRAND_RATINGS] ?? DEFAULT_BRAND_RATINGS) as BrandRatingsModel,
  };
}

function processExistingCards(
  processedElements: WeakSet<Element>,
  cache: ContentCache,
  styles: StyleInjector,
  overlay: CardOverlay,
): void {
  const cards = document.querySelectorAll(SELECTORS.ITEM_CARD);
  console.log('[Trinted] processExistingCards: found', cards.length, 'cards');
  cards.forEach(card => processCard(card, processedElements, cache, styles, overlay));
}

function processCard(
  cardEl: Element,
  processedElements: WeakSet<Element>,
  cache: ContentCache,
  styles: StyleInjector,
  overlay: CardOverlay,
): void {
  if (processedElements.has(cardEl)) return;
  processedElements.add(cardEl);

  const data = extract(cardEl);
  if (!data) return;

  console.log('[Trinted] processCard: item', data.id, '| brand:', data.brand, '| price:', data.priceRaw);

  if (isBlocked(data, cache.antiFilters)) {
    styles.setBlocked(data.id);
    overlay.hideSlot(cardEl);
    return;
  }

  if (cache.ignoredItems.has(data.id)) {
    styles.setIgnored(data.id);
    overlay.hideSlot(cardEl);
    return;
  }

  // Apply brand-rating outline via CSS injection (no DOM mutation on React elements)
  const brandRating = data.brand ? cache.brandRatings[data.brand.toLowerCase()] : undefined;
  if (brandRating) {
    styles.setRated(data.id, brandRating);
  } else {
    styles.removeRated(data.id);
  }

  const slotHandle = overlay.getOrCreateSlot(cardEl);
  checkPriceChange(slotHandle, data, cache.trackedItems, cache.settings, styles);
  attachIgnoreButton(slotHandle, data, cache, cardEl);
  attachItemMenu(slotHandle, data, cache, cardEl);

  if (data.brand) {
    const brand = data.brand;

    const reprocessAll = () => {
      document.querySelectorAll(SELECTORS.ITEM_CARD).forEach(card => {
        card.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
      });
    };

    attachBrandRatingBar(slotHandle, cardEl, brand, cache.brandRatings,
      async () => {
        await addBrandRule({ value: brand, matchType: 'contains' });
        cache.antiFilters.brands.push({ value: brand, matchType: 'contains' });
        reprocessAll();
      },
      reprocessAll,
    );
  }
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
    if (!onItem) { sendResponse({ page: 'catalog' }); return; }
    const itemSection = document.querySelector('[data-testid="item-page"], main, #item-page');
    const data = itemSection ? extract(itemSection) : null;
    sendResponse({ page: 'item', item: data });
    return;
  }

  sendResponse(null);
}

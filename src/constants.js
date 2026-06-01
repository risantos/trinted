// Storage keys
export const STORAGE_KEYS = {
  SETTINGS: 'TRINTED_SETTINGS',
  IGNORED_ITEMS: 'TRINTED_IGNORED_ITEMS',
  TRACKED_ITEMS: 'TRINTED_TRACKED_ITEMS',
  FILTER_PRESETS: 'TRINTED_FILTER_PRESETS',
  ANTI_FILTERS: 'TRINTED_ANTI_FILTERS',
};

// DOM selectors for Vinted item cards.
// These are based on observed Vinted DOM patterns and may need adjustment
// if Vinted updates their markup — check data-testid attributes first,
// then fall back to class-based selectors.
export const SELECTORS = {
  CATALOG_CONTAINER: '[data-testid="catalog-items-list"], .feed-grid',
  ITEM_CARD: '[data-testid="catalog-item"], .feed-grid__item',
  CARD_LINK: 'a[href*="/items/"]',
  CARD_PRICE: '[data-testid="price"], .ItemBox_price__',
  CARD_BRAND: '[data-testid="brand-title"], .ItemBox_brand__',
  CARD_SELLER: 'a[href*="/member/"]',
  CARD_TITLE: '[data-testid="item-title"], .ItemBox_title__',
  CARD_IMAGE: 'img[src*="vinted"]',
};

// Attribute set on processed cards to avoid re-processing on observer callbacks
export const PROCESSED_ATTR = 'data-trinted-processed';

// CSS classes injected by the content script
export const CSS_CLASSES = {
  IGNORED: 'trinted-ignored',
  BLOCKED: 'trinted-blocked',
  TRACKED: 'trinted-tracked',
  PRICE_DROP: 'trinted-price-drop',
  PRICE_RISE: 'trinted-price-rise',
  MENU_WRAP: 'trinted-menu-wrap',
  PRICE_BADGE: 'trinted-price-badge',
  PRESET_BAR: 'trinted-preset-bar',
};

export const DEFAULT_SETTINGS = {
  ignoreMode: 'hide',
  markColor: '#cccccc',
  priceDropColor: '#22c55e',
  priceRiseColor: '#ef4444',
  antiFilterMode: 'hide',
  showItemMenu: true,
};

export const DEFAULT_ANTI_FILTERS = {
  brands: [],
  sellers: [],
};

// URL params excluded when saving a filter preset (pagination, session refs)
export const PRESET_EXCLUDED_PARAMS = ['page', 'ref', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign'];

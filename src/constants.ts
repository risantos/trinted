import type { SettingsModel, AntiFiltersModel, BrandRatingsModel } from './types';

export const STORAGE_KEYS = {
  SETTINGS: 'TRINTED_SETTINGS',
  IGNORED_ITEMS: 'TRINTED_IGNORED_ITEMS',
  TRACKED_ITEMS: 'TRINTED_TRACKED_ITEMS',
  FILTER_PRESETS: 'TRINTED_FILTER_PRESETS',
  ANTI_FILTERS: 'TRINTED_ANTI_FILTERS',
  BRAND_RATINGS: 'TRINTED_BRAND_RATINGS',
} as const;

export const SELECTORS = {
  // Both the catalog grid and homepage block grid are supported.
  CATALOG_CONTAINER: '[data-testid="catalog-items-list"], .feed-grid, [data-testid="homepage-blocks"], .homepage-blocks',
  // Both layouts share data-testid="grid-item" on the card root element.
  ITEM_CARD: '[data-testid="grid-item"]',
  CARD_LINK: 'a[href*="/items/"]',
  CARD_PRICE: '[data-testid$="--price-text"], [data-testid="price"], .ItemBox_price__',
  CARD_BRAND: '[data-testid$="--description-title"], [data-testid="brand-title"], .ItemBox_brand__',
  CARD_SELLER: 'a[href*="/member/"]',
  CARD_TITLE: '[data-testid$="--description-title"], [data-testid="item-title"], .ItemBox_title__',
  CARD_IMAGE: 'img[src*="vinted"]',
  CARD_FAVOURITE: '[data-testid$="--favourite"]',
  CARD_SUMMARY: '.new-item-box__summary',
} as const;

export const PROCESSED_ATTR = 'data-trinted-processed';

export const CSS_CLASSES = {
  IGNORED: 'trinted-ignored',
  IGNORE_OVERLAY: 'trinted-ignore-overlay',
  BLOCKED: 'trinted-blocked',
  BLOCKED_OVERLAY: 'trinted-blocked-overlay',
  TRACKED: 'trinted-tracked',
  PRICE_DROP: 'trinted-price-drop',
  PRICE_RISE: 'trinted-price-rise',
  MENU_WRAP: 'trinted-menu-wrap',
  PRICE_BADGE: 'trinted-price-badge',
  PRESET_BAR: 'trinted-preset-bar',
  IGNORE_BTN: 'trinted-ignore-btn',
  BRAND_RATING_BAR: 'trinted-brand-rating-bar',
} as const;

export const DEFAULT_SETTINGS: SettingsModel = {
  ignoreMode: 'hide',
  markColor: '#cccccc',
  priceDropColor: '#22c55e',
  priceRiseColor: '#ef4444',
  antiFilterMode: 'hide',
  showItemMenu: true,
};

export const DEFAULT_ANTI_FILTERS: AntiFiltersModel = {
  brands: [],
  sellers: [],
};

export const DEFAULT_BRAND_RATINGS: BrandRatingsModel = {};

export const PRESET_EXCLUDED_PARAMS: string[] = [
  'page',
  'ref',
  'referrer',
  'utm_source',
  'utm_medium',
  'utm_campaign',
];

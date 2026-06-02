export type IgnoreMode = 'hide' | 'mark';
export type MatchType = 'contains' | 'exact';
export type StarRating = 1 | 2 | 3 | 4 | 5;

export interface SettingsModel {
  ignoreMode: IgnoreMode;
  markColor: string;
  priceDropColor: string;
  priceRiseColor: string;
  antiFilterMode: IgnoreMode;
  showItemMenu: boolean;
}

export interface IgnoredItemModel {
  id: string;
  title: string | null;
  imageUrl: string | null;
  ignoredAt: number;
}

export interface PriceEntry {
  /** Integer cents (e.g. 2500 = 25.00 in local currency). */
  price: number;
  seenAt: number;
}

export interface TrackedItemModel {
  id: string;
  title: string | null;
  url: string | null;
  imageUrl: string | null;
  seller: string | null;
  brand: string | null;
  priceHistory: PriceEntry[];
}

export interface FilterPresetParams {
  [key: string]: string | string[];
}

export interface FilterPresetModel {
  id: string;
  name: string;
  params: FilterPresetParams;
  createdAt: number;
}

export interface AntiFilterRule {
  value: string;
  matchType: MatchType;
}

export interface AntiFiltersModel {
  brands: AntiFilterRule[];
  sellers: AntiFilterRule[];
}

/** Brand ratings keyed by lowercase brand name. */
export type BrandRatingsModel = Record<string, StarRating>;

/** Extracted item data from a Vinted catalog card. */
export interface ItemData {
  id: string;
  title: string | null;
  /** Current price in integer cents, or null if parsing failed. */
  priceCents: number | null;
  priceRaw: string | null;
  brand: string | null;
  seller: string | null;
  url: string | null;
  imageUrl: string | null;
}

/** In-memory cache loaded once at content-script startup. */
export interface ContentCache {
  settings: SettingsModel;
  ignoredItems: Map<string, IgnoredItemModel>;
  trackedItems: Map<string, TrackedItemModel>;
  filterPresets: Record<string, FilterPresetModel>;
  antiFilters: AntiFiltersModel;
  brandRatings: BrandRatingsModel;
}

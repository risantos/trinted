import { PRESET_EXCLUDED_PARAMS } from '../constants';
import type { FilterPresetParams } from '../types';

/**
 * Extracts Vinted filter params from a URL into a preset-friendly object.
 * Array params (ending in []) are collected into arrays; others are plain strings.
 */
export function extractPresetParams(urlString: string): FilterPresetParams {
  const url = new URL(urlString);
  const params: FilterPresetParams = {};

  for (const [key, value] of url.searchParams.entries()) {
    if (PRESET_EXCLUDED_PARAMS.includes(key)) continue;
    if (key.endsWith('[]')) {
      const existing = params[key];
      params[key] = Array.isArray(existing) ? [...existing, value] : [value];
    } else {
      params[key] = value;
    }
  }

  return params;
}

/**
 * Builds a new URL by replacing all search params with those from a preset.
 * Preserves origin and pathname; discards existing query string.
 */
export function buildUrlWithPreset(baseUrl: string, presetParams: FilterPresetParams): string {
  const url = new URL(baseUrl);
  url.search = '';

  for (const [key, value] of Object.entries(presetParams)) {
    if (Array.isArray(value)) {
      value.forEach(v => url.searchParams.append(key, v));
    } else {
      url.searchParams.set(key, value);
    }
  }

  return url.toString();
}

export function isCatalogPage(urlString: string): boolean {
  return /\/catalog(\?|$)/.test(urlString);
}

export function isItemPage(urlString: string): boolean {
  return /\/items\/\d+/.test(urlString);
}

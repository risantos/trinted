import { PRESET_EXCLUDED_PARAMS } from '../constants.js';

/**
 * Extracts Vinted filter params from the current URL into a preset-friendly object.
 * Array params (ending in []) are collected into arrays; others are plain strings.
 */
export function extractPresetParams(urlString) {
  const url = new URL(urlString);
  const params = {};

  for (const [key, value] of url.searchParams.entries()) {
    if (PRESET_EXCLUDED_PARAMS.includes(key)) continue;
    if (key.endsWith('[]')) {
      if (!params[key]) params[key] = [];
      params[key].push(value);
    } else {
      params[key] = value;
    }
  }

  return params;
}

/**
 * Builds a new URL by replacing all filter params with those from a preset.
 * Preserves the origin and pathname, discards existing search params.
 */
export function buildUrlWithPreset(baseUrl, presetParams) {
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

export function isCatalogPage(urlString) {
  return /\/catalog(\?|$)/.test(urlString);
}

export function isItemPage(urlString) {
  return /\/items\/\d+/.test(urlString);
}

import { browser } from 'wxt/browser';
import { STORAGE_KEYS, DEFAULT_SETTINGS, DEFAULT_ANTI_FILTERS } from '../src/constants';

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async ({ reason }) => {
    if (reason !== 'install') return;

    // Set initial defaults only on first install, never overwrite existing data
    await browser.storage.local.set({
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
      [STORAGE_KEYS.IGNORED_ITEMS]: {},
      [STORAGE_KEYS.TRACKED_ITEMS]: {},
      [STORAGE_KEYS.FILTER_PRESETS]: {},
      [STORAGE_KEYS.ANTI_FILTERS]: { ...DEFAULT_ANTI_FILTERS },
    });
  });
});

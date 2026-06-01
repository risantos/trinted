import { browser } from 'wxt/browser';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../constants';
import type { SettingsModel } from '../types';

export async function getSettings(): Promise<SettingsModel> {
  const result = await browser.storage.local.get(STORAGE_KEYS.SETTINGS);
  return { ...DEFAULT_SETTINGS, ...(result[STORAGE_KEYS.SETTINGS] ?? {}) };
}

export async function updateSettings(patch: Partial<SettingsModel>): Promise<SettingsModel> {
  const current = await getSettings();
  const updated: SettingsModel = { ...current, ...patch };
  await browser.storage.local.set({ [STORAGE_KEYS.SETTINGS]: updated });
  return updated;
}

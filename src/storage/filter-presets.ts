import { browser } from 'wxt/browser';
import { STORAGE_KEYS } from '../constants';
import type { FilterPresetModel, FilterPresetParams } from '../types';

type FilterPresetsMap = Record<string, FilterPresetModel>;

async function getAll(): Promise<FilterPresetsMap> {
  const result = await browser.storage.local.get(STORAGE_KEYS.FILTER_PRESETS);
  return (result[STORAGE_KEYS.FILTER_PRESETS] ?? {}) as FilterPresetsMap;
}

async function setAll(presets: FilterPresetsMap): Promise<void> {
  await browser.storage.local.set({ [STORAGE_KEYS.FILTER_PRESETS]: presets });
}

export async function getFilterPresets(): Promise<FilterPresetsMap> {
  return getAll();
}

export async function addFilterPreset({
  name,
  params,
}: {
  name: string;
  params: FilterPresetParams;
}): Promise<FilterPresetModel> {
  const presets = await getAll();
  const id = `preset_${Date.now()}`;
  presets[id] = { id, name, params, createdAt: Date.now() };
  await setAll(presets);
  return presets[id];
}

export async function updateFilterPreset(
  id: string,
  patch: Partial<Pick<FilterPresetModel, 'name' | 'params'>>
): Promise<void> {
  const presets = await getAll();
  if (!presets[id]) return;
  presets[id] = { ...presets[id], ...patch };
  await setAll(presets);
}

export async function removeFilterPreset(id: string): Promise<void> {
  const presets = await getAll();
  delete presets[id];
  await setAll(presets);
}

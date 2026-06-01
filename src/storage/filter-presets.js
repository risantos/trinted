import { STORAGE_KEYS } from '../constants.js';

async function getAll() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.FILTER_PRESETS);
  return result[STORAGE_KEYS.FILTER_PRESETS] ?? {};
}

async function setAll(presets) {
  await chrome.storage.local.set({ [STORAGE_KEYS.FILTER_PRESETS]: presets });
}

export async function getFilterPresets() {
  return getAll();
}

export async function addFilterPreset({ name, params }) {
  const presets = await getAll();
  const id = `preset_${Date.now()}`;
  presets[id] = { id, name, params, createdAt: Date.now() };
  await setAll(presets);
  return presets[id];
}

export async function updateFilterPreset(id, patch) {
  const presets = await getAll();
  if (!presets[id]) return;
  presets[id] = { ...presets[id], ...patch };
  await setAll(presets);
}

export async function removeFilterPreset(id) {
  const presets = await getAll();
  delete presets[id];
  await setAll(presets);
}

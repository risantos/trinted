import { STORAGE_KEYS } from '../constants.js';

async function getAll() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.IGNORED_ITEMS);
  return result[STORAGE_KEYS.IGNORED_ITEMS] ?? {};
}

async function setAll(items) {
  await chrome.storage.local.set({ [STORAGE_KEYS.IGNORED_ITEMS]: items });
}

export async function getIgnoredItems() {
  return getAll();
}

export async function addIgnoredItem({ id, title, imageUrl }) {
  const items = await getAll();
  items[id] = { id, title, imageUrl, ignoredAt: Date.now() };
  await setAll(items);
}

export async function removeIgnoredItem(id) {
  const items = await getAll();
  delete items[id];
  await setAll(items);
}

export async function clearIgnoredItems() {
  await setAll({});
}

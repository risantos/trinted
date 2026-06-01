import { STORAGE_KEYS } from '../constants.js';

async function getAll() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.TRACKED_ITEMS);
  return result[STORAGE_KEYS.TRACKED_ITEMS] ?? {};
}

async function setAll(items) {
  await chrome.storage.local.set({ [STORAGE_KEYS.TRACKED_ITEMS]: items });
}

export async function getTrackedItems() {
  return getAll();
}

export async function addTrackedItem({ id, title, url, imageUrl, seller, brand, priceCents }) {
  const items = await getAll();
  items[id] = {
    id,
    title,
    url,
    imageUrl,
    seller,
    brand,
    priceHistory: [{ price: priceCents, seenAt: Date.now() }],
  };
  await setAll(items);
}

export async function updateTrackedItemPrice(id, newPriceCents) {
  const items = await getAll();
  if (!items[id]) return;
  items[id].priceHistory.push({ price: newPriceCents, seenAt: Date.now() });
  // Keep at most 50 price history entries to avoid bloating storage
  if (items[id].priceHistory.length > 50) {
    items[id].priceHistory = items[id].priceHistory.slice(-50);
  }
  await setAll(items);
}

export async function removeTrackedItem(id) {
  const items = await getAll();
  delete items[id];
  await setAll(items);
}

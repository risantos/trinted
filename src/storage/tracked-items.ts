import { browser } from 'wxt/browser';
import { STORAGE_KEYS } from '../constants';
import type { TrackedItemModel } from '../types';

type TrackedItemsMap = Record<string, TrackedItemModel>;

async function getAll(): Promise<TrackedItemsMap> {
  const result = await browser.storage.local.get(STORAGE_KEYS.TRACKED_ITEMS);
  return (result[STORAGE_KEYS.TRACKED_ITEMS] ?? {}) as TrackedItemsMap;
}

async function setAll(items: TrackedItemsMap): Promise<void> {
  await browser.storage.local.set({ [STORAGE_KEYS.TRACKED_ITEMS]: items });
}

export async function getTrackedItems(): Promise<TrackedItemsMap> {
  return getAll();
}

export async function addTrackedItem(
  item: Omit<TrackedItemModel, 'priceHistory'> & { priceCents: number }
): Promise<void> {
  const { priceCents, ...rest } = item;
  const items = await getAll();
  items[item.id] = { ...rest, priceHistory: [{ price: priceCents, seenAt: Date.now() }] };
  await setAll(items);
}

export async function updateTrackedItemPrice(id: string, newPriceCents: number): Promise<void> {
  const items = await getAll();
  if (!items[id]) return;
  items[id].priceHistory.push({ price: newPriceCents, seenAt: Date.now() });
  // Keep at most 50 price history entries to avoid bloating storage
  if (items[id].priceHistory.length > 50) {
    items[id].priceHistory = items[id].priceHistory.slice(-50);
  }
  await setAll(items);
}

export async function removeTrackedItem(id: string): Promise<void> {
  const items = await getAll();
  delete items[id];
  await setAll(items);
}

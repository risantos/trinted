import { browser } from 'wxt/browser';
import { STORAGE_KEYS } from '../constants';
import type { IgnoredItemModel } from '../types';

type IgnoredItemsMap = Record<string, IgnoredItemModel>;

async function getAll(): Promise<IgnoredItemsMap> {
  const result = await browser.storage.local.get(STORAGE_KEYS.IGNORED_ITEMS);
  return (result[STORAGE_KEYS.IGNORED_ITEMS] ?? {}) as IgnoredItemsMap;
}

async function setAll(items: IgnoredItemsMap): Promise<void> {
  await browser.storage.local.set({ [STORAGE_KEYS.IGNORED_ITEMS]: items });
}

export async function getIgnoredItems(): Promise<IgnoredItemsMap> {
  return getAll();
}

export async function addIgnoredItem(
  item: Pick<IgnoredItemModel, 'id' | 'title' | 'imageUrl'>
): Promise<void> {
  const items = await getAll();
  items[item.id] = { ...item, ignoredAt: Date.now() };
  await setAll(items);
}

export async function removeIgnoredItem(id: string): Promise<void> {
  const items = await getAll();
  delete items[id];
  await setAll(items);
}

export async function clearIgnoredItems(): Promise<void> {
  await setAll({});
}

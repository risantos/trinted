import { browser } from 'wxt/browser';
import { STORAGE_KEYS, DEFAULT_ANTI_FILTERS } from '../constants';
import type { AntiFiltersModel, MatchType } from '../types';

async function getAll(): Promise<AntiFiltersModel> {
  const result = await browser.storage.local.get(STORAGE_KEYS.ANTI_FILTERS);
  return (result[STORAGE_KEYS.ANTI_FILTERS] ?? { ...DEFAULT_ANTI_FILTERS }) as AntiFiltersModel;
}

async function setAll(antiFilters: AntiFiltersModel): Promise<void> {
  await browser.storage.local.set({ [STORAGE_KEYS.ANTI_FILTERS]: antiFilters });
}

export async function getAntiFilters(): Promise<AntiFiltersModel> {
  return getAll();
}

export async function addBrandRule({
  value,
  matchType = 'contains',
}: {
  value: string;
  matchType?: MatchType;
}): Promise<void> {
  const af = await getAll();
  af.brands.push({ value: value.toLowerCase(), matchType });
  await setAll(af);
}

export async function addSellerRule({
  value,
  matchType = 'exact',
}: {
  value: string;
  matchType?: MatchType;
}): Promise<void> {
  const af = await getAll();
  af.sellers.push({ value: value.toLowerCase(), matchType });
  await setAll(af);
}

export async function removeBrandRule(index: number): Promise<void> {
  const af = await getAll();
  af.brands.splice(index, 1);
  await setAll(af);
}

export async function removeSellerRule(index: number): Promise<void> {
  const af = await getAll();
  af.sellers.splice(index, 1);
  await setAll(af);
}

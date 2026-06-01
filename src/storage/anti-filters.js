import { STORAGE_KEYS, DEFAULT_ANTI_FILTERS } from '../constants.js';

async function getAll() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.ANTI_FILTERS);
  return result[STORAGE_KEYS.ANTI_FILTERS] ?? { ...DEFAULT_ANTI_FILTERS };
}

async function setAll(antiFilters) {
  await chrome.storage.local.set({ [STORAGE_KEYS.ANTI_FILTERS]: antiFilters });
}

export async function getAntiFilters() {
  return getAll();
}

export async function addBrandRule({ value, matchType = 'contains' }) {
  const af = await getAll();
  af.brands.push({ value: value.toLowerCase(), matchType });
  await setAll(af);
}

export async function addSellerRule({ value, matchType = 'exact' }) {
  const af = await getAll();
  af.sellers.push({ value: value.toLowerCase(), matchType });
  await setAll(af);
}

export async function removeBrandRule(index) {
  const af = await getAll();
  af.brands.splice(index, 1);
  await setAll(af);
}

export async function removeSellerRule(index) {
  const af = await getAll();
  af.sellers.splice(index, 1);
  await setAll(af);
}

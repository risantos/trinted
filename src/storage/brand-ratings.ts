import { browser } from 'wxt/browser';
import { STORAGE_KEYS } from '../constants';
import type { BrandRatingsModel, StarRating } from '../types';

async function getAll(): Promise<BrandRatingsModel> {
  const result = await browser.storage.local.get(STORAGE_KEYS.BRAND_RATINGS);
  return (result[STORAGE_KEYS.BRAND_RATINGS] ?? {}) as BrandRatingsModel;
}

async function setAll(ratings: BrandRatingsModel): Promise<void> {
  await browser.storage.local.set({ [STORAGE_KEYS.BRAND_RATINGS]: ratings });
}

export async function getBrandRatings(): Promise<BrandRatingsModel> {
  return getAll();
}

export async function setBrandRating(brand: string, rating: StarRating): Promise<void> {
  const ratings = await getAll();
  ratings[brand.toLowerCase()] = rating;
  await setAll(ratings);
}

export async function removeBrandRating(brand: string): Promise<void> {
  const ratings = await getAll();
  delete ratings[brand.toLowerCase()];
  await setAll(ratings);
}

import type { AntiFilterRule, AntiFiltersModel, ItemData } from '../../../src/types';

function matchesRule(value: string | null, rule: AntiFilterRule): boolean {
  if (!value) return false;
  const v = value.toLowerCase();
  return rule.matchType === 'exact' ? v === rule.value : v.includes(rule.value);
}

export function isBlocked(itemData: ItemData, antiFilters: AntiFiltersModel): boolean {
  const { brands = [], sellers = [] } = antiFilters;
  if (itemData.brand && brands.some(rule => matchesRule(itemData.brand, rule))) return true;
  if (itemData.seller && sellers.some(rule => matchesRule(itemData.seller, rule))) return true;
  return false;
}

import { CSS_CLASSES } from '../../../src/constants';
import type { AntiFilterRule, AntiFiltersModel, IgnoreMode, ItemData } from '../../../src/types';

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

export function applyAntiFilter(cardEl: Element, antiFilterMode: IgnoreMode): void {
  if (antiFilterMode === 'hide') {
    (cardEl as HTMLElement).style.display = 'none';
  } else {
    cardEl.classList.add(CSS_CLASSES.BLOCKED);
  }
}

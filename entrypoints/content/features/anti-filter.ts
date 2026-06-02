import { CSS_CLASSES } from '../../../src/constants';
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

export function applyAntiFilter(cardEl: Element): void {
  cardEl.querySelector(`.${CSS_CLASSES.IGNORE_BTN}`)?.remove();
  cardEl.querySelector(`.${CSS_CLASSES.MENU_WRAP}`)?.remove();
  cardEl.querySelector(`.${CSS_CLASSES.BRAND_RATING_BAR}`)?.remove();

  if (cardEl.querySelector(`.${CSS_CLASSES.BLOCKED_OVERLAY}`)) return;

  const overlay = document.createElement('div');
  overlay.className = CSS_CLASSES.BLOCKED_OVERLAY;
  (cardEl as HTMLElement).style.position = 'relative';
  cardEl.appendChild(overlay);
}

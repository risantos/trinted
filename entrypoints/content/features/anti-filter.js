import { CSS_CLASSES } from '../../../src/constants.js';

function matchesRule(value, rule) {
  if (!value) return false;
  const v = value.toLowerCase();
  return rule.matchType === 'exact' ? v === rule.value : v.includes(rule.value);
}

/**
 * Checks brand and seller against anti-filter rules.
 * Returns true if the card should be suppressed.
 */
export function isBlocked(itemData, antiFilters) {
  const { brands = [], sellers = [] } = antiFilters;

  if (itemData.brand && brands.some(rule => matchesRule(itemData.brand, rule))) return true;
  if (itemData.seller && sellers.some(rule => matchesRule(itemData.seller, rule))) return true;
  return false;
}

export function applyAntiFilter(cardEl, antiFilterMode) {
  if (antiFilterMode === 'hide') {
    cardEl.style.display = 'none';
  } else {
    cardEl.classList.add(CSS_CLASSES.BLOCKED);
  }
}

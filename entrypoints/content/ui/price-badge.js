import { CSS_CLASSES } from '../../../src/constants.js';
import { formatDelta, formatCents } from '../../../src/utils/format.js';

/**
 * Renders a price-change badge onto a card element.
 * fromCents: last known price, toCents: current price, color: CSS hex color string.
 */
export function renderPriceBadge(cardEl, { fromCents, toCents, color }) {
  // Remove any existing badge first
  cardEl.querySelector(`.${CSS_CLASSES.PRICE_BADGE}`)?.remove();

  const badge = document.createElement('div');
  badge.className = CSS_CLASSES.PRICE_BADGE;
  badge.style.backgroundColor = color;
  badge.title = `Was: ${formatCents(fromCents)} → Now: ${formatCents(toCents)}`;

  const delta = document.createElement('span');
  delta.className = 'trinted-price-badge__delta';
  delta.textContent = formatDelta(fromCents, toCents);

  badge.appendChild(delta);
  cardEl.style.position = 'relative';
  cardEl.appendChild(badge);
}

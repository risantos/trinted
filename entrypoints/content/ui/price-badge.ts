import { CSS_CLASSES } from '../../../src/constants';
import { formatDelta, formatCents } from '../../../src/utils/format';

export function renderPriceBadge(
  cardEl: Element,
  { fromCents, toCents, color }: { fromCents: number; toCents: number; color: string },
): void {
  // Remove any existing badge first
  cardEl.querySelector(`.${CSS_CLASSES.PRICE_BADGE}`)?.remove();

  const badge = document.createElement('div');
  badge.className = CSS_CLASSES.PRICE_BADGE;
  (badge as HTMLElement).style.backgroundColor = color;
  badge.title = `Was: ${formatCents(fromCents)} → Now: ${formatCents(toCents)}`;

  const delta = document.createElement('span');
  delta.className = 'trinted-price-badge__delta';
  delta.textContent = formatDelta(fromCents, toCents);

  badge.appendChild(delta);
  (cardEl as HTMLElement).style.position = 'relative';
  cardEl.appendChild(badge);
}

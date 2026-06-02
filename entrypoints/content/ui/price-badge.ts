import { CSS_CLASSES } from '../../../src/constants';
import { formatDelta, formatCents } from '../../../src/utils/format';
import type { SlotHandle } from './card-overlay';

export function renderPriceBadge(
  { slot }: SlotHandle,
  { fromCents, toCents, color }: { fromCents: number; toCents: number; color: string },
): void {
  slot.querySelector(`.${CSS_CLASSES.PRICE_BADGE}`)?.remove();

  const badge = document.createElement('div');
  badge.className = CSS_CLASSES.PRICE_BADGE;
  badge.style.backgroundColor = color;
  badge.title = `Was: ${formatCents(fromCents)} → Now: ${formatCents(toCents)}`;

  const delta = document.createElement('span');
  delta.className = 'trinted-price-badge__delta';
  delta.textContent = formatDelta(fromCents, toCents);
  badge.appendChild(delta);

  // Slot is already position:fixed matching the card — no position:relative needed
  slot.appendChild(badge);
}

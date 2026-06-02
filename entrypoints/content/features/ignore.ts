import { CSS_CLASSES } from '../../../src/constants';

export function applyIgnore(cardEl: Element): void {
  // Clean up interactive elements we injected before covering the card
  cardEl.querySelector(`.${CSS_CLASSES.IGNORE_BTN}`)?.remove();
  cardEl.querySelector(`.${CSS_CLASSES.MENU_WRAP}`)?.remove();
  cardEl.querySelector(`.${CSS_CLASSES.BRAND_RATING_BAR}`)?.remove();

  if (cardEl.querySelector(`.${CSS_CLASSES.IGNORE_OVERLAY}`)) return;

  // Overlay approach: append a child div rather than mutating React's element
  // attributes (classList/style). React only removes nodes it created in its
  // fiber tree — our appended div is invisible to React's reconciler.
  const overlay = document.createElement('div');
  overlay.className = CSS_CLASSES.IGNORE_OVERLAY;
  (cardEl as HTMLElement).style.position = 'relative';
  cardEl.appendChild(overlay);
}

export function removeIgnore(cardEl: Element): void {
  cardEl.querySelector(`.${CSS_CLASSES.IGNORE_OVERLAY}`)?.remove();
}

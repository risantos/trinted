import { CSS_CLASSES } from '../../../src/constants';
import type { IgnoreMode } from '../../../src/types';

export function applyIgnore(cardEl: Element, ignoreMode: IgnoreMode): void {
  if (ignoreMode === 'hide') {
    (cardEl as HTMLElement).style.display = 'none';
  } else {
    cardEl.classList.add(CSS_CLASSES.IGNORED);
  }
}

export function removeIgnore(cardEl: Element): void {
  (cardEl as HTMLElement).style.display = '';
  cardEl.classList.remove(CSS_CLASSES.IGNORED);
}

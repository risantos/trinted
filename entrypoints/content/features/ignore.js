import { CSS_CLASSES } from '../../../src/constants.js';

export function applyIgnore(cardEl, ignoreMode) {
  if (ignoreMode === 'hide') {
    cardEl.style.display = 'none';
  } else {
    cardEl.classList.add(CSS_CLASSES.IGNORED);
  }
}

export function removeIgnore(cardEl) {
  cardEl.style.display = '';
  cardEl.classList.remove(CSS_CLASSES.IGNORED);
}

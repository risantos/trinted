import { SELECTORS, PROCESSED_ATTR } from '../../src/constants.js';

/**
 * Creates a MutationObserver that watches the catalog container for new item
 * cards appended by Vinted's infinite scroll. Calls onNewCards with an array
 * of unprocessed card elements when new ones appear.
 *
 * Returns a disconnect function. Call it on WXT's invalidate/cleanup lifecycle.
 */
export function createCatalogObserver(onNewCards) {
  const container = document.querySelector(SELECTORS.CATALOG_CONTAINER);
  if (!container) return () => {};

  const cardSelector = SELECTORS.ITEM_CARD;

  const observer = new MutationObserver(mutations => {
    const newCards = [];

    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;

        // The added node might be the card itself or a wrapper containing cards
        if (node.matches(cardSelector) && !node.hasAttribute(PROCESSED_ATTR)) {
          newCards.push(node);
        } else {
          const nested = node.querySelectorAll(`${cardSelector}:not([${PROCESSED_ATTR}])`);
          newCards.push(...nested);
        }
      }
    }

    if (newCards.length > 0) onNewCards(newCards);
  });

  // subtree:true catches cards wrapped in extra divs by some Vinted layouts
  observer.observe(container, { childList: true, subtree: true });

  return () => observer.disconnect();
}

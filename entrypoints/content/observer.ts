import { SELECTORS, PROCESSED_ATTR } from '../../src/constants';

export function createCatalogObserver(onNewCards: (cards: Element[]) => void): () => void {
  const container = document.querySelector(SELECTORS.CATALOG_CONTAINER);
  if (!container) return () => {};

  const cardSelector = SELECTORS.ITEM_CARD;

  const observer = new MutationObserver(mutations => {
    const newCards: Element[] = [];

    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const el = node as Element;

        // The added node might be the card itself or a wrapper containing cards
        if (el.matches(cardSelector) && !el.hasAttribute(PROCESSED_ATTR)) {
          newCards.push(el);
        } else {
          const nested = el.querySelectorAll(`${cardSelector}:not([${PROCESSED_ATTR}])`);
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

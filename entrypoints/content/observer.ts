import { SELECTORS } from '../../src/constants';

/**
 * Watches document.body (rather than a specific container) so that new cards
 * are detected even after React replaces entire container DOM nodes during a
 * re-render. rAF batching absorbs rapid mutation cascades.
 */
export function createCatalogObserver(onNewCards: (cards: Element[]) => void): () => void {
  const cardSelector = SELECTORS.ITEM_CARD;
  let pending: Element[] = [];
  let rafId = 0;

  const flush = () => {
    if (pending.length > 0) {
      onNewCards(pending);
      pending = [];
    }
  };

  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const el = node as Element;
        if (el.matches(cardSelector)) {
          pending.push(el);
        } else {
          pending.push(...el.querySelectorAll(cardSelector));
        }
      }
    }
    if (pending.length > 0) {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(flush);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  return () => { observer.disconnect(); cancelAnimationFrame(rafId); };
}

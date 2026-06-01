import { SELECTORS } from '../../src/constants';

export function createCatalogObserver(onNewCards: (cards: Element[]) => void): () => void {
  const container = document.querySelector(SELECTORS.CATALOG_CONTAINER);

  if (container) {
    return observeContainer(container, onNewCards);
  }

  // Container not in DOM yet (React hasn't rendered). Watch body until it appears.
  console.log('[Trinted] catalog container not found — waiting for React to render it');
  let cardObserverDisconnect: (() => void) | null = null;

  const bodyObserver = new MutationObserver(() => {
    const found = document.querySelector(SELECTORS.CATALOG_CONTAINER);
    if (!found) return;

    console.log('[Trinted] catalog container appeared, attaching card observer');
    bodyObserver.disconnect();

    const existing = found.querySelectorAll(SELECTORS.ITEM_CARD);
    if (existing.length > 0) onNewCards([...existing]);

    cardObserverDisconnect = observeContainer(found, onNewCards);
  });

  bodyObserver.observe(document.body, { childList: true, subtree: true });

  return () => {
    bodyObserver.disconnect();
    cardObserverDisconnect?.();
  };
}

function observeContainer(container: Element, onNewCards: (cards: Element[]) => void): () => void {
  const cardSelector = SELECTORS.ITEM_CARD;

  const observer = new MutationObserver(mutations => {
    const newCards: Element[] = [];

    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const el = node as Element;

        if (el.matches(cardSelector)) {
          newCards.push(el);
        } else {
          newCards.push(...el.querySelectorAll(cardSelector));
        }
      }
    }

    if (newCards.length > 0) onNewCards(newCards);
  });

  observer.observe(container, { childList: true, subtree: true });

  return () => observer.disconnect();
}

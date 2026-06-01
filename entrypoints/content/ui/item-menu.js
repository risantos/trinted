import { CSS_CLASSES } from '../../../src/constants.js';
import {
  addIgnoredItem,
  addTrackedItem,
  addBrandRule,
  addSellerRule,
} from '../../../src/storage/index.js';

/**
 * Attaches a hover overlay to a card with quick-action buttons.
 * cache is the shared in-memory state object from the orchestrator.
 */
export function attachItemMenu(cardEl, itemData, cache) {
  if (!cache.settings.showItemMenu) return;
  if (cardEl.querySelector(`.${CSS_CLASSES.MENU_WRAP}`)) return;

  const wrap = document.createElement('div');
  wrap.className = CSS_CLASSES.MENU_WRAP;

  const actions = [
    {
      label: cache.ignoredItems.has(itemData.id) ? '✓ Ignored' : 'Ignore',
      disabled: cache.ignoredItems.has(itemData.id),
      onClick: async () => {
        await addIgnoredItem(itemData);
        cache.ignoredItems.set(itemData.id, itemData);
        // Trigger re-process via a custom event so the orchestrator handles it
        cardEl.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
      },
    },
    {
      label: cache.trackedItems.has(itemData.id) ? '✓ Tracking' : 'Track price',
      disabled: cache.trackedItems.has(itemData.id),
      onClick: async () => {
        if (!itemData.priceCents) return;
        await addTrackedItem({ ...itemData });
        cache.trackedItems.set(itemData.id, {
          ...itemData,
          priceHistory: [{ price: itemData.priceCents, seenAt: Date.now() }],
        });
        wrap.querySelector('[data-action="track"]').textContent = '✓ Tracking';
        wrap.querySelector('[data-action="track"]').disabled = true;
      },
    },
    itemData.brand && {
      label: 'Block brand',
      onClick: async () => {
        await addBrandRule({ value: itemData.brand, matchType: 'contains' });
        cache.antiFilters.brands.push({ value: itemData.brand, matchType: 'contains' });
        cardEl.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
      },
    },
    itemData.seller && {
      label: 'Block seller',
      onClick: async () => {
        await addSellerRule({ value: itemData.seller, matchType: 'exact' });
        cache.antiFilters.sellers.push({ value: itemData.seller, matchType: 'exact' });
        cardEl.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
      },
    },
  ].filter(Boolean);

  const actionKeys = ['ignore', 'track', 'block-brand', 'block-seller'];

  for (let i = 0; i < actions.length; i++) {
    const action = actions[i];
    const btn = document.createElement('button');
    btn.className = 'trinted-menu-btn';
    btn.dataset.action = actionKeys[i];
    btn.textContent = action.label;
    btn.disabled = action.disabled ?? false;
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      action.onClick();
    });
    wrap.appendChild(btn);
  }

  cardEl.style.position = 'relative';
  cardEl.appendChild(wrap);
}

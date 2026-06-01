import { CSS_CLASSES } from '../../../src/constants';
import {
  addIgnoredItem,
  addTrackedItem,
  addBrandRule,
  addSellerRule,
} from '../../../src/storage/index';
import type { ContentCache, ItemData } from '../../../src/types';

interface MenuAction {
  label: string;
  disabled?: boolean;
  onClick: () => Promise<void>;
}

export function attachItemMenu(cardEl: Element, itemData: ItemData, cache: ContentCache): void {
  if (!cache.settings.showItemMenu) return;
  if (cardEl.querySelector(`.${CSS_CLASSES.MENU_WRAP}`)) return;

  const wrap = document.createElement('div');
  wrap.className = CSS_CLASSES.MENU_WRAP;

  const actions: MenuAction[] = [
    {
      label: cache.ignoredItems.has(itemData.id) ? '✓ Ignored' : 'Ignore',
      disabled: cache.ignoredItems.has(itemData.id),
      onClick: async () => {
        await addIgnoredItem(itemData);
        cache.ignoredItems.set(itemData.id, { ...itemData, ignoredAt: Date.now() });
        cardEl.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
      },
    },
    {
      label: cache.trackedItems.has(itemData.id) ? '✓ Tracking' : 'Track price',
      disabled: cache.trackedItems.has(itemData.id),
      onClick: async () => {
        if (!itemData.priceCents) return;
        await addTrackedItem({ ...itemData, priceCents: itemData.priceCents });
        cache.trackedItems.set(itemData.id, {
          id: itemData.id,
          title: itemData.title,
          url: itemData.url,
          imageUrl: itemData.imageUrl,
          seller: itemData.seller,
          brand: itemData.brand,
          priceHistory: [{ price: itemData.priceCents, seenAt: Date.now() }],
        });
        const trackBtn = wrap.querySelector<HTMLButtonElement>('[data-action="track"]');
        if (trackBtn) { trackBtn.textContent = '✓ Tracking'; trackBtn.disabled = true; }
      },
    },
    ...(itemData.brand ? [{
      label: 'Block brand',
      onClick: async () => {
        await addBrandRule({ value: itemData.brand!, matchType: 'contains' });
        cache.antiFilters.brands.push({ value: itemData.brand!, matchType: 'contains' });
        cardEl.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
      },
    }] : []),
    ...(itemData.seller ? [{
      label: 'Block seller',
      onClick: async () => {
        await addSellerRule({ value: itemData.seller!, matchType: 'exact' });
        cache.antiFilters.sellers.push({ value: itemData.seller!, matchType: 'exact' });
        cardEl.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
      },
    }] : []),
  ];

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

  (cardEl as HTMLElement).style.position = 'relative';
  cardEl.appendChild(wrap);
}

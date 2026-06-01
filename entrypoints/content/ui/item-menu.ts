import { CSS_CLASSES, SELECTORS } from '../../../src/constants';
import {
  addIgnoredItem,
  addTrackedItem,
  addBrandRule,
  addSellerRule,
} from '../../../src/storage/index';
import type { ContentCache, ItemData } from '../../../src/types';

const IGNORE_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.68L5.68 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.68L18.32 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>
</svg>`;

export function attachIgnoreButton(cardEl: Element, itemData: ItemData, cache: ContentCache): void {
  if (cardEl.querySelector(`.${CSS_CLASSES.IGNORE_BTN}`)) return;

  const btn = document.createElement('button');
  btn.className = CSS_CLASSES.IGNORE_BTN;
  btn.type = 'button';
  btn.title = 'Ignore item';
  btn.setAttribute('aria-label', 'Ignore item');
  btn.innerHTML = IGNORE_ICON_SVG;

  btn.addEventListener('click', async e => {
    e.preventDefault();
    e.stopPropagation();
    await addIgnoredItem(itemData);
    cache.ignoredItems.set(itemData.id, { ...itemData, ignoredAt: Date.now() });
    cardEl.dispatchEvent(new CustomEvent('trinted:reprocess', { bubbles: true }));
  });

  const favouriteBtn = cardEl.querySelector(SELECTORS.CARD_FAVOURITE);
  const container = favouriteBtn?.parentElement ?? null;

  if (container) {
    container.insertBefore(btn, favouriteBtn);
    console.log('[Trinted] ignore button attached next to favourite for item', itemData.id);
  } else {
    (cardEl as HTMLElement).style.position = 'relative';
    cardEl.appendChild(btn);
    console.log('[Trinted] ignore button attached to card (favourite container not found) for item', itemData.id);
  }
}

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

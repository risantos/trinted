import { updateTrackedItemPrice } from '../../../src/storage/tracked-items';
import { renderPriceBadge } from '../ui/price-badge';
import type { SlotHandle } from '../ui/card-overlay';
import type { StyleInjector } from '../ui/style-injector';
import type { ItemData, SettingsModel, TrackedItemModel } from '../../../src/types';

export function checkPriceChange(
  slotHandle: SlotHandle,
  itemData: ItemData,
  trackedItemsCache: Map<string, TrackedItemModel>,
  settings: SettingsModel,
  styles: StyleInjector,
): void {
  const tracked = trackedItemsCache.get(itemData.id);
  if (!tracked) return;

  const lastEntry = tracked.priceHistory.at(-1);

  if (!lastEntry || itemData.priceCents == null) {
    // Tracked but price unavailable — show tracking ring only
    styles.setTracked(itemData.id, '#6366f1');
    return;
  }

  if (itemData.priceCents === lastEntry.price) {
    styles.setTracked(itemData.id, '#6366f1');
    return;
  }

  // Price changed — persist and show coloured ring + badge
  tracked.priceHistory.push({ price: itemData.priceCents, seenAt: Date.now() });
  updateTrackedItemPrice(itemData.id, itemData.priceCents);

  const isDrop = itemData.priceCents < lastEntry.price;
  const color = isDrop ? settings.priceDropColor : settings.priceRiseColor;
  styles.setTracked(itemData.id, color);
  renderPriceBadge(slotHandle, { fromCents: lastEntry.price, toCents: itemData.priceCents, color });
}

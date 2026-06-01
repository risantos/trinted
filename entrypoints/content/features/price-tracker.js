import { CSS_CLASSES } from '../../../src/constants.js';
import { updateTrackedItemPrice } from '../../../src/storage/tracked-items.js';
import { renderPriceBadge } from '../ui/price-badge.js';

/**
 * Checks if a card's current price differs from the stored price.
 * If it changed, updates storage and renders a price badge on the card.
 *
 * trackedItemsCache is a Map<id, TrackedItemModel> held in memory by the orchestrator.
 * settings contains priceDropColor and priceRiseColor.
 */
export function checkPriceChange(cardEl, itemData, trackedItemsCache, settings) {
  const tracked = trackedItemsCache.get(itemData.id);
  if (!tracked) return;

  const lastEntry = tracked.priceHistory.at(-1);
  if (!lastEntry || itemData.priceCents == null) return;

  if (itemData.priceCents === lastEntry.price) {
    cardEl.classList.add(CSS_CLASSES.TRACKED);
    return;
  }

  // Price changed — update in-memory cache and persist
  tracked.priceHistory.push({ price: itemData.priceCents, seenAt: Date.now() });
  updateTrackedItemPrice(itemData.id, itemData.priceCents);

  const isDrop = itemData.priceCents < lastEntry.price;
  const color = isDrop ? settings.priceDropColor : settings.priceRiseColor;
  cardEl.classList.add(CSS_CLASSES.TRACKED, isDrop ? CSS_CLASSES.PRICE_DROP : CSS_CLASSES.PRICE_RISE);
  renderPriceBadge(cardEl, { fromCents: lastEntry.price, toCents: itemData.priceCents, color });
}

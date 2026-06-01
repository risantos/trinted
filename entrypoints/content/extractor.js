import { SELECTORS } from '../../src/constants.js';
import { parsePriceToCents } from '../../src/utils/format.js';

/**
 * Extracts structured item data from a Vinted catalog card element.
 * Returns null if a valid item ID cannot be determined.
 */
export function extract(cardEl) {
  const id = extractId(cardEl);
  if (!id) return null;

  return {
    id,
    title: extractTitle(cardEl),
    priceCents: extractPriceCents(cardEl),
    priceRaw: extractPriceRaw(cardEl),
    brand: extractBrand(cardEl),
    seller: extractSeller(cardEl),
    url: extractUrl(cardEl),
    imageUrl: extractImageUrl(cardEl),
  };
}

function extractId(cardEl) {
  const link = cardEl.querySelector(SELECTORS.CARD_LINK);
  if (!link) return null;
  const match = link.getAttribute('href')?.match(/\/items\/(\d+)/);
  return match ? match[1] : null;
}

function extractTitle(cardEl) {
  const el = cardEl.querySelector(SELECTORS.CARD_TITLE);
  return el?.textContent?.trim() ?? null;
}

function extractPriceRaw(cardEl) {
  const el = cardEl.querySelector(SELECTORS.CARD_PRICE);
  return el?.textContent?.trim() ?? null;
}

function extractPriceCents(cardEl) {
  return parsePriceToCents(extractPriceRaw(cardEl));
}

function extractBrand(cardEl) {
  const el = cardEl.querySelector(SELECTORS.CARD_BRAND);
  if (el) return el.textContent.trim().toLowerCase();

  // Vinted sometimes embeds item data as JSON in a script tag or data attribute
  try {
    const propsAttr = cardEl.getAttribute('data-react-props') ??
      cardEl.closest('[data-react-props]')?.getAttribute('data-react-props');
    if (propsAttr) {
      const props = JSON.parse(propsAttr);
      return props?.item?.brand_title?.toLowerCase() ?? null;
    }
  } catch {
    // ignore parse errors
  }

  return null;
}

function extractSeller(cardEl) {
  const link = cardEl.querySelector(SELECTORS.CARD_SELLER);
  if (!link) return null;
  // href pattern: /member/{username} or /{locale}/member/{username}
  const match = link.getAttribute('href')?.match(/\/member\/([^/?#]+)/);
  return match ? match[1].toLowerCase() : null;
}

function extractUrl(cardEl) {
  const link = cardEl.querySelector(SELECTORS.CARD_LINK);
  if (!link) return null;
  const href = link.getAttribute('href');
  return href ? new URL(href, location.origin).toString() : null;
}

function extractImageUrl(cardEl) {
  const img = cardEl.querySelector(SELECTORS.CARD_IMAGE) ?? cardEl.querySelector('img');
  return img?.src ?? img?.getAttribute('data-src') ?? null;
}

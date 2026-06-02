import { CSS_CLASSES, SELECTORS } from '../../../src/constants';
import { setBrandRating, removeBrandRating } from '../../../src/storage/index';
import { RATING_COLORS } from '../ui/style-injector';
import type { SlotHandle } from '../ui/card-overlay';
import type { BrandRatingsModel, StarRating } from '../../../src/types';

const STARS = [1, 2, 3, 4, 5] as const;

function applyRatingColor(bar: HTMLElement, rating: StarRating | undefined): void {
  // Remove any existing rating color class
  bar.style.removeProperty('border-color');
  if (rating) bar.style.borderColor = RATING_COLORS[rating];
}

function renderBar(
  bar: HTMLElement,
  brand: string,
  savedRating: StarRating | undefined,
  brandRatings: BrandRatingsModel,
  editMode: boolean,
  pendingRating: StarRating | undefined,
  onBlockBrand: () => Promise<void>,
  onRatingChange: () => void,
): void {
  bar.innerHTML = '';
  bar.classList.toggle('trinted-brand-rating-bar--editing', editMode);
  applyRatingColor(bar, savedRating);

  const displayRating = editMode ? pendingRating : savedRating;

  // ── 🚫 Block brand ─────────────────────────────────────────
  const blockBtn = document.createElement('button');
  blockBtn.type = 'button';
  blockBtn.className = 'trinted-rating-action-btn';
  blockBtn.textContent = '🚫';
  blockBtn.title = `Block brand "${brand}" — hide all its items`;
  blockBtn.setAttribute('aria-label', blockBtn.title);
  blockBtn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    onBlockBrand();
  });
  bar.appendChild(blockBtn);

  // ── ✕ Clear rating ─────────────────────────────────────────
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'trinted-rating-action-btn';
  clearBtn.textContent = '✕';
  clearBtn.title = 'Clear brand rating';
  clearBtn.setAttribute('aria-label', 'Clear brand rating');
  clearBtn.disabled = !savedRating && !pendingRating;
  clearBtn.addEventListener('click', async e => {
    e.preventDefault();
    e.stopPropagation();
    await removeBrandRating(brand);
    delete brandRatings[brand.toLowerCase()];
    renderBar(bar, brand, undefined, brandRatings, false, undefined, onBlockBrand, onRatingChange);
    onRatingChange();
  });
  bar.appendChild(clearBtn);

  // ── ☆ Star buttons ─────────────────────────────────────────
  const starBtns: HTMLButtonElement[] = [];

  for (const n of STARS) {
    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'trinted-star-btn';
    star.disabled = !editMode;
    star.textContent = n <= (displayRating ?? 0) ? '★' : '☆';
    star.title = editMode
      ? `Rate "${brand}": ${n} star${n > 1 ? 's' : ''}`
      : savedRating
        ? `"${brand}": ${savedRating}★ — click ✏ to edit`
        : `Rate "${brand}"`;
    star.setAttribute('aria-label', star.title);
    starBtns.push(star);

    if (editMode) {
      star.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        renderBar(bar, brand, savedRating, brandRatings, true, n as StarRating, onBlockBrand, onRatingChange);
      });
      star.addEventListener('mouseover', () => {
        starBtns.forEach((s, i) => { s.textContent = i < n ? '★' : '☆'; });
      });
      star.addEventListener('mouseout', () => {
        starBtns.forEach((s, i) => { s.textContent = i < (pendingRating ?? 0) ? '★' : '☆'; });
      });
    }

    bar.appendChild(star);
  }

  // ── ✏ / ✓ Edit / Confirm ───────────────────────────────────
  const actionBtn = document.createElement('button');
  actionBtn.type = 'button';
  actionBtn.className = 'trinted-rating-action-btn';

  if (editMode) {
    actionBtn.textContent = '✓';
    actionBtn.title = 'Confirm rating';
    actionBtn.setAttribute('aria-label', 'Confirm rating');
    actionBtn.addEventListener('click', async e => {
      e.preventDefault();
      e.stopPropagation();
      const ratingToSave = pendingRating ?? savedRating;
      if (ratingToSave) {
        await setBrandRating(brand, ratingToSave);
        brandRatings[brand.toLowerCase()] = ratingToSave;
      }
      renderBar(bar, brand, ratingToSave, brandRatings, false, undefined, onBlockBrand, onRatingChange);
      onRatingChange();
    });
  } else {
    actionBtn.textContent = '✏';
    actionBtn.title = `Rate brand: ${brand}`;
    actionBtn.setAttribute('aria-label', `Rate brand: ${brand}`);
    actionBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      renderBar(bar, brand, savedRating, brandRatings, true, savedRating, onBlockBrand, onRatingChange);
    });
  }

  bar.appendChild(actionBtn);
}

export function attachBrandRatingBar(
  { slot, bindHover }: SlotHandle,
  cardEl: Element,
  brand: string,
  brandRatings: BrandRatingsModel,
  onBlockBrand: () => Promise<void>,
  onRatingChange: () => void,
): void {
  if (slot.querySelector(`.${CSS_CLASSES.BRAND_RATING_BAR}`)) return;

  const bar = document.createElement('div');
  bar.className = CSS_CLASSES.BRAND_RATING_BAR;

  const brandEl = cardEl.querySelector(SELECTORS.CARD_BRAND) as HTMLElement | null;
  const cardRect = (cardEl as HTMLElement).getBoundingClientRect();

  if (brandEl) {
    const brandRect = brandEl.getBoundingClientRect();
    bar.style.top = `${brandRect.top - cardRect.top}px`;
    bar.style.height = `${brandRect.height}px`;
  } else {
    const summaryEl = cardEl.querySelector(SELECTORS.CARD_SUMMARY) as HTMLElement | null;
    if (summaryEl) {
      const summaryRect = summaryEl.getBoundingClientRect();
      bar.style.top = `${summaryRect.top - cardRect.top + 2}px`;
    }
  }

  renderBar(bar, brand, brandRatings[brand.toLowerCase()], brandRatings, false, undefined, onBlockBrand, onRatingChange);

  bindHover(bar);
  slot.appendChild(bar);
}

import { CSS_CLASSES, SELECTORS } from '../../../src/constants';
import { setBrandRating, removeBrandRating } from '../../../src/storage/index';
import type { SlotHandle } from '../ui/card-overlay';
import type { BrandRatingsModel, StarRating } from '../../../src/types';

const STARS = [1, 2, 3, 4, 5] as const;

function renderBar(
  bar: HTMLElement,
  brand: string,
  savedRating: StarRating | undefined,
  brandRatings: BrandRatingsModel,
  editMode: boolean,
  pendingRating: StarRating | undefined,
): void {
  bar.innerHTML = '';
  bar.classList.toggle('trinted-brand-rating-bar--editing', editMode);

  const displayRating = editMode ? pendingRating : savedRating;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'trinted-rating-action-btn';
  clearBtn.textContent = '✕';
  clearBtn.title = 'Clear brand rating';
  clearBtn.setAttribute('aria-label', 'Clear brand rating');
  clearBtn.disabled = !savedRating;
  clearBtn.addEventListener('click', async e => {
    e.preventDefault();
    e.stopPropagation();
    await removeBrandRating(brand);
    delete brandRatings[brand.toLowerCase()];
    renderBar(bar, brand, undefined, brandRatings, false, undefined);
  });
  bar.appendChild(clearBtn);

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
        ? `"${brand}" rated ${savedRating} star${savedRating > 1 ? 's' : ''} — click ✏ to edit`
        : `Rate "${brand}"`;
    star.setAttribute('aria-label', star.title);
    starBtns.push(star);

    if (editMode) {
      star.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        renderBar(bar, brand, savedRating, brandRatings, true, n as StarRating);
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
      renderBar(bar, brand, ratingToSave, brandRatings, false, undefined);
    });
  } else {
    actionBtn.textContent = '✏';
    actionBtn.title = `Rate brand: ${brand}`;
    actionBtn.setAttribute('aria-label', `Rate brand: ${brand}`);
    actionBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      renderBar(bar, brand, savedRating, brandRatings, true, savedRating);
    });
  }

  bar.appendChild(actionBtn);
}

export function attachBrandRatingBar(
  { slot, bindHover }: SlotHandle,
  cardEl: Element,
  brand: string,
  brandRatings: BrandRatingsModel,
): void {
  if (slot.querySelector(`.${CSS_CLASSES.BRAND_RATING_BAR}`)) return;

  const bar = document.createElement('div');
  bar.className = CSS_CLASSES.BRAND_RATING_BAR;

  // Read summary height from the React element (read-only, never mutates)
  const summaryEl = cardEl.querySelector(SELECTORS.CARD_SUMMARY) as HTMLElement | null;
  const summaryHeight = summaryEl?.offsetHeight ?? 85;
  bar.style.bottom = `${summaryHeight}px`;

  console.log('[Trinted] attachBrandRatingBar:', brand, '| bottom:', summaryHeight);

  renderBar(bar, brand, brandRatings[brand.toLowerCase()], brandRatings, false, undefined);

  bindHover(bar);
  slot.appendChild(bar);
}

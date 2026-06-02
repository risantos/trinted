import { CSS_CLASSES, SELECTORS } from '../../../src/constants';
import { setBrandRating, removeBrandRating } from '../../../src/storage/index';
import type { BrandRatingsModel, StarRating } from '../../../src/types';

const STARS = [1, 2, 3, 4, 5] as const;

function renderStars(bar: HTMLElement, brand: string, currentRating: StarRating | undefined, brandRatings: BrandRatingsModel): void {
  bar.innerHTML = '';

  const label = document.createElement('span');
  label.className = 'trinted-brand-rating-label';
  label.textContent = brand;
  bar.appendChild(label);

  for (const n of STARS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'trinted-star-btn';
    btn.dataset.star = String(n);
    btn.textContent = n <= (currentRating ?? 0) ? '★' : '☆';
    btn.title = `Rate ${brand} ${n} star${n > 1 ? 's' : ''}`;
    btn.setAttribute('aria-label', btn.title);

    btn.addEventListener('click', async e => {
      e.preventDefault();
      e.stopPropagation();

      // TODO: implement your star-click logic here.
      // currentRating is the brand's existing rating (undefined if unrated).
      // n is the star value the user clicked.
      // Clicking the same star a second time should remove the rating.
      //
      // Constraints:
      // - Call setBrandRating(brand, n) to persist a new rating
      // - Call removeBrandRating(brand) to clear it
      // - Update brandRatings[brand] in-place so other cards see the change immediately
      // - Re-render the bar by calling renderStars(bar, brand, newRating, brandRatings)
    });

    bar.appendChild(btn);
  }
}

export function attachBrandRatingBar(
  cardEl: Element,
  brand: string,
  brandRatings: BrandRatingsModel,
): void {
  if (cardEl.querySelector(`.${CSS_CLASSES.BRAND_RATING_BAR}`)) return;

  const bar = document.createElement('div');
  bar.className = CSS_CLASSES.BRAND_RATING_BAR;

  // Position at the bottom of the image section, just above the summary text.
  // We read the rendered summary height so the bar sits at the right boundary.
  const summaryEl = cardEl.querySelector(SELECTORS.CARD_SUMMARY) as HTMLElement | null;
  const summaryHeight = summaryEl?.offsetHeight ?? 85;
  bar.style.bottom = `${summaryHeight}px`;

  renderStars(bar, brand, brandRatings[brand.toLowerCase()], brandRatings);

  (cardEl as HTMLElement).style.position = 'relative';
  cardEl.appendChild(bar);
}

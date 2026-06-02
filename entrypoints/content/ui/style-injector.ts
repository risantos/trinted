import type { StarRating } from '../../../src/types';

const RATING_COLORS: Record<StarRating, string> = {
  1: '#dc2626',
  2: '#ea580c',
  3: '#ca8a04',
  4: '#22c55e',
  5: '#166534'
};

export { RATING_COLORS };

/**
 * Injects a <style> tag into document.head to apply visual state to Vinted
 * cards without touching React's DOM tree. CSS rules target Vinted's own
 * data-testid attributes, which React never reconciles against.
 */
export class StyleInjector {
  private readonly styleEl: HTMLStyleElement;
  private readonly ignored = new Set<string>();
  private readonly blocked = new Set<string>();
  private readonly rated = new Map<string, StarRating>();

  constructor() {
    this.styleEl = document.createElement('style');
    this.styleEl.id = 'trinted-dynamic';
    document.head.appendChild(this.styleEl);
  }

  setIgnored(id: string): void {
    this.ignored.add(id);
    this.flush();
  }
  setBlocked(id: string): void {
    this.blocked.add(id);
    this.flush();
  }

  setRated(id: string, rating: StarRating): void {
    this.rated.set(id, rating);
    this.flush();
  }
  removeRated(id: string): void {
    this.rated.delete(id);
    this.flush();
  }

  private flush(): void {
    const lines: string[] = [];

    for (const [id, rating] of this.rated) {
      const color = RATING_COLORS[rating];
      lines.push(
        `.feed-grid__item:has([data-testid="product-item-id-${id}"])` +
          ` { outline: 1px solid ${color} !important; outline-offset: -2px !important; }`
      );
    }

    for (const id of this.ignored) {
      lines.push(
        `.feed-grid__item:has([data-testid="product-item-id-${id}"])` +
          ` { opacity: 0.25 !important; filter: grayscale(80%) !important; pointer-events: none !important; outline: none !important; }`
      );
    }

    for (const id of this.blocked) {
      lines.push(
        `.feed-grid__item:has([data-testid="product-item-id-${id}"])` +
          ` { opacity: 0.1 !important; filter: grayscale(100%) !important; pointer-events: none !important; outline: none !important; }`
      );
    }

    this.styleEl.textContent = lines.join('\n');
  }
}

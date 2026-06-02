import type { StarRating } from '../../../src/types';

const RATING_COLORS: Record<StarRating, string> = {
  1: '#dc2626',
  2: '#ea580c',
  3: '#ca8a04',
  4: '#22c55e',
  5: '#166534',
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
  private readonly tracked = new Map<string, string>(); // id → outline color

  constructor() {
    this.styleEl = document.createElement('style');
    this.styleEl.id = 'trinted-dynamic';
    document.head.appendChild(this.styleEl);
  }

  setIgnored(id: string): void { this.ignored.add(id); this.flush(); }
  setBlocked(id: string): void { this.blocked.add(id); this.flush(); }

  setRated(id: string, rating: StarRating): void { this.rated.set(id, rating); this.flush(); }
  removeRated(id: string): void { this.rated.delete(id); this.flush(); }

  setTracked(id: string, color: string): void { this.tracked.set(id, color); this.flush(); }
  removeTracked(id: string): void { this.tracked.delete(id); this.flush(); }

  private flush(): void {
    const lines: string[] = [];
    const sel = (id: string) => `[data-testid="grid-item"]:has([href*="/items/${id}"])`;

    for (const [id, rating] of this.rated) {
      lines.push(`${sel(id)} { outline: 1px solid ${RATING_COLORS[rating]} !important; outline-offset: -2px !important; }`);
    }

    // Tracked outline overrides rated outline when both apply
    for (const [id, color] of this.tracked) {
      lines.push(`${sel(id)} { outline: 2px solid ${color} !important; outline-offset: -2px !important; }`);
    }

    for (const id of this.ignored) {
      lines.push(`${sel(id)} { opacity: 0.25 !important; filter: grayscale(80%) !important; pointer-events: none !important; outline: none !important; }`);
    }

    for (const id of this.blocked) {
      lines.push(`${sel(id)} { opacity: 0.1 !important; filter: grayscale(100%) !important; pointer-events: none !important; outline: none !important; }`);
    }

    this.styleEl.textContent = lines.join('\n');
  }
}

/**
 * Injects a <style> tag into document.head to apply visual state to Vinted
 * cards without touching React's DOM tree. CSS rules target Vinted's own
 * data-testid attributes, which React never reconciles against.
 */
export class StyleInjector {
  private readonly styleEl: HTMLStyleElement;
  private readonly ignored = new Set<string>();
  private readonly blocked = new Set<string>();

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

  private flush(): void {
    const lines: string[] = [];

    for (const id of this.ignored) {
      lines.push(
        `.feed-grid__item:has([data-testid="product-item-id-${id}"])` +
        ` { opacity: 0.25 !important; filter: grayscale(80%) !important; pointer-events: none !important; }`
      );
    }

    for (const id of this.blocked) {
      lines.push(
        `.feed-grid__item:has([data-testid="product-item-id-${id}"])` +
        ` { opacity: 0.1 !important; filter: grayscale(100%) !important; pointer-events: none !important; }`
      );
    }

    this.styleEl.textContent = lines.join('\n');
  }
}

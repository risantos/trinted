const HOVER_GRACE_MS = 80;

export interface SlotHandle {
  readonly slot: HTMLDivElement;
  /** Call this on every interactive element added to the slot so hover state is maintained
   *  even when the mouse travels between the card and the element. */
  bindHover(el: Element): void;
}

/**
 * Manages a single fixed-position overlay in document.body that holds all
 * injected UI for every processed card. Nothing is appended to React's DOM.
 *
 * Each card gets a "slot" — a fixed div sized and positioned over the card.
 * Interactive elements (ignore button, menu, rating bar) live inside the slot
 * and are absolutely positioned within it, so they visually align with the card.
 *
 * Hover state is maintained via addEventListener on the card element itself
 * (safe — event listeners are not part of the DOM structure React hydrates against).
 */
export class CardOverlay {
  private readonly container: HTMLDivElement;
  private readonly slots = new Map<Element, SlotHandle>();
  private rafId = 0;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'trinted-overlay';
    document.body.appendChild(this.container);

    const scheduleUpdate = () => {
      cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame(() => this.updatePositions());
    };
    window.addEventListener('scroll', scheduleUpdate, { passive: true, capture: true });
    window.addEventListener('resize', scheduleUpdate);
  }

  getOrCreateSlot(cardEl: Element): SlotHandle {
    const existing = this.slots.get(cardEl);
    if (existing) return existing;

    const slot = document.createElement('div');
    slot.className = 'trinted-slot';
    this.container.appendChild(slot);

    let hoverTimer: ReturnType<typeof setTimeout> | undefined;
    const setHover = () => { clearTimeout(hoverTimer); slot.classList.add('trinted-slot--hover'); };
    const clearHover = () => { hoverTimer = setTimeout(() => slot.classList.remove('trinted-slot--hover'), HOVER_GRACE_MS); };

    // addEventListener on React elements is hydration-safe (no structural DOM change)
    cardEl.addEventListener('mouseenter', setHover);
    cardEl.addEventListener('mouseleave', clearHover);

    const handle: SlotHandle = {
      slot,
      bindHover(el: Element) {
        el.addEventListener('mouseenter', setHover);
        el.addEventListener('mouseleave', clearHover);
      },
    };

    this.slots.set(cardEl, handle);
    this.syncSlot(cardEl, slot);
    return handle;
  }

  hideSlot(cardEl: Element): void {
    const handle = this.slots.get(cardEl);
    if (handle) handle.slot.hidden = true;
  }

  private syncSlot(cardEl: Element, slot: HTMLDivElement): void {
    const r = cardEl.getBoundingClientRect();
    if (!r.width) { slot.hidden = true; return; }
    slot.hidden = false;
    slot.style.top = `${r.top}px`;
    slot.style.left = `${r.left}px`;
    slot.style.width = `${r.width}px`;
    slot.style.height = `${r.height}px`;
  }

  updatePositions(): void {
    // Sync ALL slots, including hidden ones — a slot may have been hidden because
    // getBoundingClientRect() returned zero at creation time (layout not yet settled).
    // Re-syncing gives it a second chance to appear once the card is laid out.
    for (const [cardEl, { slot }] of this.slots) {
      this.syncSlot(cardEl, slot);
    }
  }

  teardown(): void {
    this.container.remove();
    this.slots.clear();
  }
}

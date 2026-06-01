/**
 * Converts a price string as displayed on Vinted into integer cents.
 * Handles locale-specific formatting: "25,00 €", "£12.50", "10.00 €", "8 €".
 * Returns null if parsing fails.
 */
export function parsePriceToCents(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return null;

  const commaIdx = cleaned.lastIndexOf(',');
  const dotIdx = cleaned.lastIndexOf('.');

  let normalized: string;
  if (commaIdx > dotIdx) {
    // European format: "1.234,56" or "25,00" — comma is decimal separator
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else {
    // Anglo format: "1,234.56" or "12.50" — dot is decimal separator
    normalized = cleaned.replace(/,/g, '');
  }

  const value = parseFloat(normalized);
  if (isNaN(value)) return null;
  return Math.round(value * 100);
}

/**
 * Formats integer cents back into a human-readable price string.
 * e.g. 2500 → "25.00"
 */
export function formatCents(cents: number | null | undefined): string {
  if (cents == null) return '—';
  return (cents / 100).toFixed(2);
}

/**
 * Formats a price delta for display.
 * e.g. fromCents=3000, toCents=2500 → "−5.00"
 */
export function formatDelta(fromCents: number, toCents: number): string {
  const delta = toCents - fromCents;
  const sign = delta < 0 ? '−' : '+';
  return `${sign}${formatCents(Math.abs(delta))}`;
}

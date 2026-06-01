/**
 * Converts a price string as displayed on Vinted into integer cents.
 * Handles locale-specific formatting: "25,00 €", "£12.50", "10.00 €", "8 €".
 * Returns null if parsing fails.
 */
export function parsePriceToCents(raw) {
  if (!raw) return null;
  // Remove currency symbols, spaces, and non-numeric chars except . and ,
  const cleaned = raw.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return null;

  let normalized;
  const commaIdx = cleaned.lastIndexOf(',');
  const dotIdx = cleaned.lastIndexOf('.');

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
export function formatCents(cents) {
  if (cents == null) return '—';
  return (cents / 100).toFixed(2);
}

/**
 * Formats a price delta for display.
 * e.g. from 3000, to 2500 → "−5.00"
 */
export function formatDelta(fromCents, toCents) {
  const delta = toCents - fromCents;
  const sign = delta < 0 ? '−' : '+';
  return `${sign}${formatCents(Math.abs(delta))}`;
}

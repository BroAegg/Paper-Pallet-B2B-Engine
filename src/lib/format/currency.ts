/**
 * Strict Indonesian Rupiah and number formatters (id-ID locale).
 * Always formats currency as `Rp 1.234.567` with zero decimal noise.
 */

export function formatIdr(amount: number): string {
  const rounded = Math.round(amount);
  const absFormatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  return rounded < 0 ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

export function formatNumberId(value: number, maxFractionDigits = 1): string {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function formatPercent(value: number, fractionDigits = 1): string {
  return `${value.toFixed(fractionDigits)}%`;
}

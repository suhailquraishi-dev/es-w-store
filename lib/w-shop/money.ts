/* Money helpers. The provider sends decimal numbers ({ value: 24.99, currency: "USD" });
   we hold integer minor units so sums are exact. Safe to import on the client. */

import type { Money } from "./types";

/** ISO 4217 minor-unit exponents for the provider's currencies that differ from 2. */
const EXPONENTS: Record<string, number> = { JPY: 0 };

export function currencyExponent(currency: string): number {
  return EXPONENTS[currency.toUpperCase()] ?? 2;
}

/** 24.99 USD -> 2499. Goes through a fixed-precision string so 0.1 + 0.2 style float
    error can't shave or add a cent. Throws on negative or non-finite values. */
export function toMinor(value: number, currency: string): number {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`Invalid money value: ${value}`);
  const exp = currencyExponent(currency);
  const [whole, frac = ""] = value.toFixed(exp + 2).split(".");
  const digits = frac.slice(0, exp);
  const next = frac.charAt(exp);
  let minor = Number(whole) * 10 ** exp + (digits ? Number(digits) : 0);
  if (next && Number(next) >= 5) minor += 1; // round half up at the minor unit
  return minor;
}

export function money(value: number, currency: string): Money {
  const code = currency.toUpperCase();
  return { amountMinor: toMinor(value, code), currency: code };
}

export function multiply(m: Money, qty: number): Money {
  return { amountMinor: m.amountMinor * qty, currency: m.currency };
}

/** Minor units back to a decimal string for analytics and structured data: 2499 USD -> "24.99". */
export function toMajorString(m: Money): string {
  const exp = currencyExponent(m.currency);
  return (m.amountMinor / 10 ** exp).toFixed(exp);
}

export function formatMoney(m: Money, locale = "en-US"): string {
  const exp = currencyExponent(m.currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: m.currency,
    minimumFractionDigits: exp,
    maximumFractionDigits: exp,
  }).format(m.amountMinor / 10 ** exp);
}

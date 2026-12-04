import type { CartItem } from '../features/cart/cartStore';

export interface CartTotals {
  oneTimePence: number;
  recurringMonthlyPence: number;
  dueTodayPence: number;
  hasEbooks: boolean;
  hasMembership: boolean;
}

/**
 * Separate one-time e-book purchases from recurring £4.99/month membership
 * charges so UK checkout summaries clearly show what is due today vs. monthly.
 */
export function computeCartTotals(items: CartItem[]): CartTotals {
  let oneTimePence = 0;
  let recurringMonthlyPence = 0;
  let hasEbooks = false;
  let hasMembership = false;

  for (const item of items) {
    const lineTotal = item.unit_price_pence * item.quantity;
    if (item.item_type === 'membership') {
      hasMembership = true;
      recurringMonthlyPence += lineTotal;
    } else {
      hasEbooks = true;
      oneTimePence += lineTotal;
    }
  }

  return {
    oneTimePence,
    recurringMonthlyPence,
    dueTodayPence: oneTimePence + recurringMonthlyPence,
    hasEbooks,
    hasMembership,
  };
}

const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i;

/** Validate optional UK postcode input (blank is valid because field is optional). */
export function isValidUkPostcode(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return UK_POSTCODE_REGEX.test(trimmed);
}

import { describe, expect, it } from 'vitest';
import { formatGbp } from '../lib/formatCurrency';
import { getImpactMessage } from '../features/impact/impactMessages';
import { useCartStore } from '../features/cart/cartStore';

describe('Retrovital frontend core helpers', () => {
  it('formats GBP pence correctly', () => {
    expect(formatGbp(199)).toBe('£1.99');
    expect(formatGbp(499)).toBe('£4.99');
  });

  it('returns non-quantified social impact messages', () => {
    expect(getImpactMessage(true, false)).toContain('mental health, education');
    expect(getImpactMessage(false, true)).toContain('£4.99/month');
    expect(getImpactMessage(true, true)).toContain('e-books and £4.99/month');
  });

  it('manages cart items for e-books and membership', () => {
    const store = useCartStore.getState();
    store.clearCart();
    store.addEbook({ id: 1, title: 'Test E-Book', price_pence: 199 });
    store.addMembership({ name: 'Retrovital Membership', price_pence: 499 });

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(items.find((i) => i.item_type === 'ebook')?.quantity).toBe(1);
    expect(items.find((i) => i.item_type === 'membership')?.unit_price_pence).toBe(499);
  });
});

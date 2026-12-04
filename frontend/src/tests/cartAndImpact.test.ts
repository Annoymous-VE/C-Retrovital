import { describe, expect, it } from 'vitest';
import { formatGbp } from '../lib/formatCurrency';
import { computeCartTotals, isValidUkPostcode } from '../lib/cartTotals';
import { buildResponsiveSrcSet, optimizeImageUrl } from '../lib/lowData';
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

  it('separates one-time e-book totals from recurring monthly membership charges', () => {
    const totals = computeCartTotals([
      {
        id: 'ebook-1',
        item_type: 'ebook',
        ebook_id: 1,
        title: 'Guide One',
        unit_price_pence: 199,
        quantity: 2,
      },
      {
        id: 'membership',
        item_type: 'membership',
        title: 'Retrovital Membership',
        unit_price_pence: 499,
        quantity: 1,
      },
    ]);

    expect(totals.oneTimePence).toBe(398);
    expect(totals.recurringMonthlyPence).toBe(499);
    expect(totals.dueTodayPence).toBe(897);
    expect(totals.hasEbooks).toBe(true);
    expect(totals.hasMembership).toBe(true);
  });

  it('validates optional UK postcodes accurately', () => {
    expect(isValidUkPostcode('')).toBe(true);
    expect(isValidUkPostcode('SW1A 1AA')).toBe(true);
    expect(isValidUkPostcode('e16an')).toBe(true);
    expect(isValidUkPostcode('12345')).toBe(false);
  });

  it('optimises Unsplash image URLs for low-data WebP delivery', () => {
    const sample = 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=900&q=80';
    const optimised = optimizeImageUrl(sample, 480);
    expect(optimised).toContain('w=480');
    expect(optimised).toContain('fm=webp');
    expect(optimised).toContain('q=70');

    const srcset = buildResponsiveSrcSet(sample, [360, 720]);
    expect(srcset).toContain('360w');
    expect(srcset).toContain('720w');
    expect(optimizeImageUrl('/local/cover.png', 480)).toBe('/local/cover.png');
  });

  it('clears the basket cleanly after simulated demo checkout', () => {
    const store = useCartStore.getState();
    store.addEbook({ id: 9, title: 'Community Resilience Pack', price_pence: 199 });
    expect(useCartStore.getState().items.length).toBeGreaterThan(0);

    store.clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});

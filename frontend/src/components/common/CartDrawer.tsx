import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../features/cart/cartStore';
import { formatGbp } from '../../lib/formatCurrency';
import { computeCartTotals } from '../../lib/cartTotals';
import { getImpactMessage } from '../../features/impact/impactMessages';

export function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCartStore();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isDrawerOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const totals = computeCartTotals(items);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Your basket">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#F7F9F8] h-full flex flex-col shadow-2xl overscroll-contain">
        <div className="flex items-center justify-between border-b border-[#153534]/15 bg-white px-5 py-4">
          <h2 className="font-serif text-xl text-[#153534]">Your Basket</h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close basket"
            className="rounded-full p-2 text-[#222927] hover:bg-[#153534]/10 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center space-y-3 border border-[#153534]/10">
              <p className="text-sm text-[#4E5653]">Your basket is currently empty.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  to="/store"
                  onClick={closeDrawer}
                  className="inline-block rounded-full bg-[#153534] px-5 py-2 text-sm font-semibold text-white hover:bg-[#153534]/90"
                >
                  Browse £1.99 E-Books
                </Link>
                <Link
                  to="/membership"
                  onClick={closeDrawer}
                  className="inline-block rounded-full border border-[#153534]/25 bg-white px-4 py-2 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8]"
                >
                  Membership
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#153534]/10 bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B54E33]">
                      {item.item_type === 'membership' ? 'Recurring Monthly' : 'One-Time Digital'}
                    </span>
                    <p className="font-serif text-base text-[#153534] truncate">{item.title}</p>
                  </div>
                  <span className="font-semibold text-sm text-[#153534] tabular-nums shrink-0">
                    {formatGbp(item.unit_price_pence * item.quantity)}
                    {item.item_type === 'membership' ? '/mo' : ''}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  {item.item_type === 'ebook' ? (
                    <div className="flex items-center border border-[#153534]/20 rounded-full bg-[#F7F9F8]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2.5 py-1 hover:bg-[#153534]/10 rounded-l-full cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-2.5 py-1 font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2.5 py-1 hover:bg-[#153534]/10 rounded-r-full cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <span className="text-[#4E5653]">Billed monthly · Cancel anytime</span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-[#B54E33] font-semibold hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#153534]/15 bg-white p-5 space-y-4">
            <div className="rounded-xl bg-[#E9EFEA] p-3 text-xs text-[#153534] leading-relaxed" aria-live="polite">
              <strong className="font-semibold">Social Mission: </strong>
              {getImpactMessage(totals.hasEbooks, totals.hasMembership)}
            </div>

            {/* Separated One-Time vs Recurring Billing Breakdown */}
            <div className="space-y-1.5 text-sm border-b border-stone-100 pb-3">
              {totals.oneTimePence > 0 && (
                <div className="flex justify-between text-[#4E5653]">
                  <span>One-time digital e-books</span>
                  <span className="tabular-nums font-medium text-[#222927]">
                    {formatGbp(totals.oneTimePence)}
                  </span>
                </div>
              )}
              {totals.recurringMonthlyPence > 0 && (
                <div className="flex justify-between text-[#4E5653]">
                  <span>Monthly membership (recurring)</span>
                  <span className="tabular-nums font-medium text-[#222927]">
                    {formatGbp(totals.recurringMonthlyPence)} / month
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4E5653]">
                <span>Digital delivery</span>
                <span className="font-medium text-[#153534]">Instant &amp; Free</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#153534] pt-1">
                <span>Total due today</span>
                <span className="tabular-nums">{formatGbp(totals.dueTodayPence)}</span>
              </div>
            </div>

            <Link
              to="/cart"
              onClick={closeDrawer}
              className="block w-full text-center rounded-full bg-[#B54E33] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9D4129] transition-colors"
            >
              Proceed to Checkout →
            </Link>
            <p className="text-[11px] text-center text-[#4E5653]">
              Secure UK Stripe &amp; PayPal checkout · GDPR preferences &amp; postcode captured on next step
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

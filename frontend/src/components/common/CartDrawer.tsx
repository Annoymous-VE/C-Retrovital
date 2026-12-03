import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../features/cart/cartStore';
import { formatGbp } from '../../lib/formatCurrency';
import { getImpactMessage } from '../../features/impact/impactMessages';

type PaymentMethod = 'upi' | 'netbanking' | 'card';

export function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [bank, setBank] = useState('HDFC Bank');
  const [paidSuccess, setPaidSuccess] = useState(false);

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

  const hasEbooks = items.some((i) => i.item_type === 'ebook');
  const hasMembership = items.some((i) => i.item_type === 'membership');
  const totalPence = items.reduce((sum, i) => sum + i.unit_price_pence * i.quantity, 0);

  const handlePayNow = () => {
    setPaidSuccess(true);
    setTimeout(() => {
      clearCart();
      setPaidSuccess(false);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#F5F0E6] h-full flex flex-col shadow-2xl overscroll-contain">
        <div className="flex items-center justify-between border-b border-[#183B3A]/15 bg-white px-5 py-4">
          <h2 className="font-serif text-xl text-[#183B3A]">Your Cart</h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-[#343A38] hover:bg-[#183B3A]/10 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {paidSuccess ? (
            <div className="rounded-2xl bg-white p-8 text-center space-y-3 border border-[#183B3A]/15">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#183B3A] text-white text-lg">
                ✓
              </span>
              <h3 className="font-serif text-xl text-[#183B3A]">Payment Confirmed (Demo)</h3>
              <p className="text-sm text-[#343A38]/80">
                Processed via {paymentMethod.toUpperCase()}. Thank you for supporting Retrovital.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center space-y-3 border border-[#183B3A]/10">
              <p className="text-sm text-[#343A38]/80">Your cart is currently empty.</p>
              <Link
                to="/store"
                onClick={closeDrawer}
                className="inline-block rounded-full bg-[#183B3A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#183B3A]/90"
              >
                Browse E-Books
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#183B3A]/10 bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D77D61]">
                      {item.item_type === 'membership' ? 'Recurring Monthly' : 'One-Time Digital'}
                    </span>
                    <p className="font-serif text-base text-[#183B3A] truncate">{item.title}</p>
                  </div>
                  <span className="font-semibold text-sm text-[#183B3A] tabular-nums">
                    {formatGbp(item.unit_price_pence * item.quantity)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  {item.item_type === 'ebook' ? (
                    <div className="flex items-center border border-[#183B3A]/20 rounded-full bg-[#F5F0E6]/50">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2.5 py-1 hover:bg-[#183B3A]/10 rounded-l-full cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-2.5 py-1 font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2.5 py-1 hover:bg-[#183B3A]/10 rounded-r-full cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <span className="text-[#343A38]/70">Billed monthly</span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-[#D77D61] font-medium hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !paidSuccess && (
          <div className="border-t border-[#183B3A]/15 bg-white p-5 space-y-4">
            <div className="rounded-xl bg-[#183B3A]/5 p-3 text-xs text-[#183B3A]">
              {getImpactMessage(hasEbooks, hasMembership)}
            </div>

            {/* Bill Breakdown */}
            <div className="space-y-1.5 text-sm border-b border-stone-100 pb-3">
              <div className="flex justify-between text-[#343A38]/80">
                <span>Items Subtotal</span>
                <span className="tabular-nums">{formatGbp(totalPence)}</span>
              </div>
              <div className="flex justify-between text-[#343A38]/80">
                <span>Digital Delivery</span>
                <span className="font-medium text-[#183B3A]">Free</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#183B3A] pt-1">
                <span>Total Bill</span>
                <span className="tabular-nums">{formatGbp(totalPence)}</span>
              </div>
            </div>

            {/* Payment Method Selector (UPI, NetBanking, Card) */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#183B3A]">
                Pay With
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'upi', label: 'UPI' },
                    { id: 'netbanking', label: 'NetBanking' },
                    { id: 'card', label: 'Card' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      paymentMethod === m.id
                        ? 'border-[#183B3A] bg-[#183B3A] text-white'
                        : 'border-[#183B3A]/20 bg-[#FAF8F4] text-[#343A38] hover:border-[#183B3A]/40'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {paymentMethod === 'upi' && (
                <div>
                  <label htmlFor="drawer-upi-id" className="sr-only">
                    UPI ID
                  </label>
                  <input
                    id="drawer-upi-id"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="Enter UPI ID (e.g. name@upi)…"
                    className="w-full rounded-lg border border-[#183B3A]/20 bg-[#FAF8F4] px-3 py-2 text-xs text-[#343A38]"
                  />
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div>
                  <label htmlFor="drawer-bank" className="sr-only">
                    Select Bank
                  </label>
                  <select
                    id="drawer-bank"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    className="w-full rounded-lg border border-[#183B3A]/20 bg-[#FAF8F4] px-3 py-2 text-xs text-[#343A38]"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="State Bank of India">State Bank of India</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="UK Faster Payments">UK Faster Payments</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handlePayNow}
              className="w-full rounded-full bg-[#D77D61] px-5 py-3 text-sm font-semibold text-white hover:bg-[#D77D61]/90 transition-colors cursor-pointer"
            >
              Pay {formatGbp(totalPence)} Now
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useAuthStore } from '../../auth/authStore';
import { useCartStore } from '../cartStore';
import { getImpactMessage } from '../../impact/impactMessages';
import { getStoredAttribution } from '../../tracking/attribution';
import { EmptyState, ErrorState } from '../../../components/common/StatusStates';

export function CartPage() {
  const { items, updateQuantity, removeItem } = useCartStore();
  const { user, token } = useAuthStore();

  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [segment, setSegment] = useState<'student' | 'educator' | 'supporter' | 'other'>('supporter');
  const [postcode, setPostcode] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasEbooks = items.some((i) => i.item_type === 'ebook');
  const hasMembership = items.some((i) => i.item_type === 'membership');
  const totalPence = items.reduce((sum, i) => sum + i.unit_price_pence * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <h1 className="font-serif text-3xl text-[#183B3A]">Your Basket</h1>
        <EmptyState message="Your basket is empty. Browse our £1.99 e-books or £4.99/month membership." />
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/store"
            className="rounded-full bg-[#183B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#183B3A]/90"
          >
            Browse E-Books →
          </Link>
          <Link
            to="/membership"
            className="rounded-full border border-[#183B3A]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#183B3A] hover:bg-white/80"
          >
            View Membership →
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      const attribution = getStoredAttribution();
      const res = await apiFetch<{ checkout_url: string }>(
        '/checkout/session',
        {
          method: 'POST',
          body: JSON.stringify({
            items: items.map((i) => ({
              item_type: i.item_type,
              ebook_id: i.ebook_id,
              quantity: i.quantity,
            })),
            customer_name: customerName,
            customer_email: customerEmail,
            segment,
            postcode: postcode || null,
            marketing_consent: marketingConsent,
            consent_version: 'demo-v1',
            attribution,
          }),
        },
        token,
      );
      window.location.href = res.checkout_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">Checkout</p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#183B3A]">Your Basket</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#183B3A]/10 bg-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-[#F5F0E6] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#183B3A]">
                  {item.item_type === 'membership' ? 'Recurring Monthly' : 'One-Time Digital'}
                </span>
                <h2 className="mt-1.5 font-serif text-xl text-[#183B3A]">{item.title}</h2>
                <p className="text-sm text-[#343A38]/75 tabular-nums">
                  {formatGbp(item.unit_price_pence)}
                  {item.item_type === 'membership' ? ' / month' : ' each'}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {item.item_type === 'ebook' && (
                  <div className="flex items-center border border-[#183B3A]/20 rounded-full bg-[#F5F0E6]/40">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1 hover:bg-[#183B3A]/10 rounded-l-full cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1 hover:bg-[#183B3A]/10 rounded-r-full cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                )}
                <span className="font-bold text-[#183B3A] w-16 text-right tabular-nums">
                  {formatGbp(item.unit_price_pence * item.quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-sm text-[#D77D61] font-medium hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-[#183B3A]/15 bg-[#183B3A]/5 p-5 text-sm text-[#183B3A]">
            <strong className="font-semibold">Social Mission: </strong>
            {getImpactMessage(hasEbooks, hasMembership)}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#183B3A]/10 bg-white p-6 space-y-5 shadow-xs lg:sticky lg:top-28">
          <div className="flex items-center justify-between text-lg font-bold text-[#183B3A] border-b border-stone-100 pb-4">
            <span>Subtotal</span>
            <span className="tabular-nums text-2xl">{formatGbp(totalPence)}</span>
          </div>

          {!token ? (
            <div className="space-y-4">
              <p className="text-sm text-[#343A38]/85 leading-relaxed">
                Please log in or create an account before checkout so your e-books and membership
                are linked to your account.
              </p>
              <Link
                to="/login?redirect=/cart"
                className="block w-full text-center rounded-full bg-[#183B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#183B3A]/90 transition-colors"
              >
                Log in / Register to Checkout
              </Link>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-4">
              {error && <ErrorState message={error} />}
              <div>
                <label htmlFor="checkout-name" className="block text-sm font-medium text-[#343A38]">
                  Full name
                </label>
                <input
                  id="checkout-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#183B3A]/20 bg-white px-3.5 py-2 text-sm text-[#343A38]"
                />
              </div>
              <div>
                <label htmlFor="checkout-email" className="block text-sm font-medium text-[#343A38]">
                  Email
                </label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#183B3A]/20 bg-white px-3.5 py-2 text-sm text-[#343A38]"
                />
              </div>
              <div>
                <label htmlFor="checkout-segment" className="block text-sm font-medium text-[#343A38]">
                  I am a…
                </label>
                <select
                  id="checkout-segment"
                  name="segment"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value as typeof segment)}
                  className="mt-1 w-full rounded-lg border border-[#183B3A]/20 bg-white px-3.5 py-2 text-sm text-[#343A38]"
                >
                  <option value="supporter">Supporter</option>
                  <option value="student">Student</option>
                  <option value="educator">Educator</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="checkout-postcode" className="block text-sm font-medium text-[#343A38]">
                  UK Postcode (optional)
                </label>
                <input
                  id="checkout-postcode"
                  name="postal-code"
                  autoComplete="postal-code"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  placeholder="e.g. SW1A 1AA…"
                  className="mt-1 w-full rounded-lg border border-[#183B3A]/20 bg-white px-3.5 py-2 text-sm text-[#343A38]"
                />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-[#343A38]/85 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 accent-[#183B3A]"
                />
                <span>
                  I would like to receive optional updates from Retrovital (demo consent v1).
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#183B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#183B3A]/90 disabled:opacity-50 cursor-pointer transition-colors"
              >
                {submitting ? 'Redirecting to Stripe…' : 'Proceed to Stripe Checkout'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

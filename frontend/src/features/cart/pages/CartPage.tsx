import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { computeCartTotals, isValidUkPostcode } from '../../../lib/cartTotals';
import { useAuthStore } from '../../auth/authStore';
import { useCartStore } from '../cartStore';
import { getImpactMessage } from '../../impact/impactMessages';
import { getStoredAttribution } from '../../tracking/attribution';
import { ImpactOpenAccessRibbon } from '../../../components/common/ImpactOpenAccessRibbon';
import { EmptyState, ErrorState } from '../../../components/common/StatusStates';
import { AnimatedListItem } from '../../../components/motion/AnimatedList';

export function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem } = useCartStore();
  const { user, token, login, register } = useAuthStore();

  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [segment, setSegment] = useState<'student' | 'educator' | 'supporter' | 'other'>('supporter');
  const [postcode, setPostcode] = useState('');
  const [postcodeError, setPostcodeError] = useState<string | null>(null);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [paymentProvider, setPaymentProvider] = useState<'stripe' | 'paypal'>('stripe');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inline checkout authentication state so buyers do not lose momentum
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const hasPrefilledRef = useRef(false);

  useEffect(() => {
    if (user && !hasPrefilledRef.current) {
      setCustomerName((prev) => prev || user.full_name || '');
      setCustomerEmail((prev) => prev || user.email || '');
      hasPrefilledRef.current = true;
    }
    if (!user) {
      hasPrefilledRef.current = false;
    }
  }, [user]);

  const totals = computeCartTotals(items);

  if (items.length === 0) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <h1 className="font-serif text-3xl text-[#153534]">Your Basket</h1>
        <EmptyState message="Your basket is empty. Browse our £1.99 e-books or £4.99/month membership." />
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/store"
            className="rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#153534]/90"
          >
            Browse £1.99 E-Books →
          </Link>
          <Link
            to="/membership"
            className="rounded-full border border-[#153534]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8]"
          >
            View Membership →
          </Link>
        </div>
      </div>
    );
  }

  const handleInlineAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        await register(authEmail, authPassword, authFullName);
      } else {
        await login(authEmail, authPassword);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed. Please check your details.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!isValidUkPostcode(postcode)) {
      setPostcodeError('Please enter a valid UK postcode (e.g. SW1A 1AA) or leave blank.');
      return;
    }
    setPostcodeError(null);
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
            postcode: postcode.trim() || null,
            marketing_consent: marketingConsent,
            consent_version: 'demo-v1',
            payment_provider: paymentProvider,
            attribution,
          }),
        },
        token,
      );
      if (res.checkout_url.startsWith('/')) {
        navigate(res.checkout_url);
      } else {
        window.location.href = res.checkout_url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B54E33]">
          Unified Checkout
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#153534]">Your Basket &amp; Checkout</h1>
      </div>

      <ImpactOpenAccessRibbon context="cart" />

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          {items.map((item, idx) => (
            <AnimatedListItem key={item.id} index={idx}>
              <div
                className="rounded-2xl border border-[#153534]/12 bg-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs"
              >
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-[#E9EFEA] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#153534]">
                  {item.item_type === 'membership' ? 'Recurring Monthly' : 'One-Time Digital'}
                </span>
                <h2 className="mt-1.5 font-serif text-xl text-[#153534]">{item.title}</h2>
                <p className="text-sm text-[#4E5653] tabular-nums">
                  {formatGbp(item.unit_price_pence)}
                  {item.item_type === 'membership' ? ' / month · Cancel anytime' : ' each'}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {item.item_type === 'ebook' && (
                  <div className="flex items-center border border-[#153534]/20 rounded-full bg-[#F7F9F8]">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.title}`}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1 hover:bg-[#153534]/10 rounded-l-full cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.title}`}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1 hover:bg-[#153534]/10 rounded-r-full cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                )}
                <span className="font-bold text-[#153534] w-20 text-right tabular-nums">
                  {formatGbp(item.unit_price_pence * item.quantity)}
                  {item.item_type === 'membership' ? '/mo' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-sm text-[#B54E33] font-semibold hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
              </div>
            </AnimatedListItem>
          ))}

          <div
            className="rounded-2xl border border-[#153534]/15 bg-[#E9EFEA] p-5 text-sm text-[#153534]"
            aria-live="polite"
          >
            <strong className="font-semibold">Dynamic Basket Impact: </strong>
            {getImpactMessage(totals.hasEbooks, totals.hasMembership)}
          </div>
        </div>

        {/* Right Column: Clear Split Billing Summary + Inline Auth / Stripe Checkout */}
        <div className="lg:col-span-5 rounded-2xl glass-surface-light p-6 space-y-5 shadow-xs lg:sticky lg:top-28">
          <div className="space-y-2 border-b border-stone-100 pb-4 text-sm">
            {totals.oneTimePence > 0 && (
              <div className="flex items-center justify-between text-[#4E5653]">
                <span>One-time digital e-books</span>
                <span className="tabular-nums font-semibold text-[#222927]">
                  {formatGbp(totals.oneTimePence)}
                </span>
              </div>
            )}
            {totals.recurringMonthlyPence > 0 && (
              <div className="flex items-center justify-between text-[#4E5653]">
                <span>Monthly membership (recurring)</span>
                <span className="tabular-nums font-semibold text-[#222927]">
                  {formatGbp(totals.recurringMonthlyPence)} / mo
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-lg font-bold text-[#153534] pt-2">
              <span>Total due today</span>
              <span className="tabular-nums text-2xl">{formatGbp(totals.dueTodayPence)}</span>
            </div>
          </div>

          {!token ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-serif text-xl text-[#153534]">
                  {authMode === 'login' ? 'Sign in to complete checkout' : 'Create a quick account'}
                </h2>
                <p className="text-xs text-[#4E5653]">
                  Your purchased e-books and membership access are saved directly to your account.
                </p>
              </div>

              {authError && <ErrorState message={authError} />}

              <form onSubmit={handleInlineAuth} className="space-y-3">
                {authMode === 'register' && (
                  <div>
                    <label htmlFor="inline-auth-name" className="block text-xs font-semibold text-[#153534]">
                      Full name
                    </label>
                    <input
                      id="inline-auth-name"
                      name="name"
                      autoComplete="name"
                      required
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="inline-auth-email" className="block text-xs font-semibold text-[#153534]">
                    Email
                  </label>
                  <input
                    id="inline-auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com…"
                    className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
                  />
                </div>
                <div>
                  <label htmlFor="inline-auth-password" className="block text-xs font-semibold text-[#153534]">
                    Password
                  </label>
                  <input
                    id="inline-auth-password"
                    name="password"
                    type="password"
                    autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#153534]/90 disabled:opacity-50 cursor-pointer"
                >
                  {authLoading
                    ? 'Please wait…'
                    : authMode === 'login'
                      ? 'Log In & Continue'
                      : 'Register & Continue'}
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="font-semibold text-[#B54E33] hover:underline cursor-pointer"
                >
                  {authMode === 'login' ? 'New here? Create an account' : 'Already registered? Log in'}
                </button>
                <span className="text-[#4E5653]">Demo: member@retrovital.demo / member1234</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-4">
              {error && <ErrorState message={error} />}
              <div>
                <label htmlFor="checkout-name" className="block text-sm font-medium text-[#222927]">
                  Full name
                </label>
                <input
                  id="checkout-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
                />
              </div>
              <div>
                <label htmlFor="checkout-email" className="block text-sm font-medium text-[#222927]">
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
                  className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
                />
              </div>
              <div>
                <label htmlFor="checkout-segment" className="block text-sm font-medium text-[#222927]">
                  I am a…
                </label>
                <select
                  id="checkout-segment"
                  name="segment"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value as typeof segment)}
                  className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
                >
                  <option value="supporter">Supporter</option>
                  <option value="student">Student</option>
                  <option value="educator">Educator</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="checkout-postcode" className="block text-sm font-medium text-[#222927]">
                  UK Postcode (optional)
                </label>
                <input
                  id="checkout-postcode"
                  name="postal-code"
                  autoComplete="postal-code"
                  aria-describedby="postcode-help"
                  aria-invalid={Boolean(postcodeError)}
                  value={postcode}
                  onChange={(e) => {
                    setPostcode(e.target.value);
                    if (postcodeError) setPostcodeError(null);
                  }}
                  placeholder="e.g. SW1A 1AA…"
                  className="mt-1 w-full rounded-lg border border-[#153534]/20 bg-white px-3.5 py-2 text-sm text-[#222927]"
                />
                <p id="postcode-help" className="mt-1 text-[11px] text-[#4E5653]">
                  Used anonymously to map UK community reach for CIC grant funding—never shared externally.
                </p>
                {postcodeError && (
                  <p className="mt-1 text-xs font-medium text-[#B54E33]" role="alert">
                    {postcodeError}
                  </p>
                )}
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#222927] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 accent-[#153534]"
                />
                <span>
                  I would like to receive optional UK GDPR email updates from Retrovital (demo consent v1).
                </span>
              </label>

              <fieldset className="pt-1">
                <legend className="block text-sm font-medium text-[#222927] mb-2">
                  Payment Method
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  <label
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                      paymentProvider === 'stripe'
                        ? 'border-[#153534] bg-[#E9EFEA] text-[#153534]'
                        : 'border-[#153534]/20 bg-white text-[#4E5653] hover:border-[#153534]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentProvider"
                      value="stripe"
                      checked={paymentProvider === 'stripe'}
                      onChange={() => setPaymentProvider('stripe')}
                      className="sr-only"
                    />
                    <span>Stripe (Card / Apple Pay)</span>
                  </label>
                  <label
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                      paymentProvider === 'paypal'
                        ? 'border-[#153534] bg-[#E9EFEA] text-[#153534]'
                        : 'border-[#153534]/20 bg-white text-[#4E5653] hover:border-[#153534]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentProvider"
                      value="paypal"
                      checked={paymentProvider === 'paypal'}
                      onChange={() => setPaymentProvider('paypal')}
                      className="sr-only"
                    />
                    <span>PayPal</span>
                  </label>
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#B54E33] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9D4129] disabled:opacity-50 cursor-pointer transition-colors"
              >
                {submitting
                  ? `Redirecting to ${paymentProvider === 'paypal' ? 'PayPal' : 'Stripe'}…`
                  : `Proceed to ${paymentProvider === 'paypal' ? 'PayPal' : 'Stripe'} Checkout`}
              </button>
              <p className="text-[11px] text-center text-[#4E5653]">
                Webhook-verified activation · Stripe &amp; PayPal supported
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

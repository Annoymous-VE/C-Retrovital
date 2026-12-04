import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { useCartStore } from '../../cart/cartStore';

/**
 * Simulated Stripe / PayPal checkout screen for local demo environments
 * when live external merchant API keys are not configured.
 */
export function CheckoutDemoPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order_id') || '';
  const sessionId = searchParams.get('session_id') || '';
  const provider = searchParams.get('provider') === 'paypal' ? 'PayPal' : 'Stripe';

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmPayment() {
    if (!orderId || !sessionId) {
      setError('Missing order or session details for demo checkout.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch<{ status: string }>('/webhooks/demo-complete', {
        method: 'POST',
        body: JSON.stringify({
          order_id: Number(orderId),
          session_id: sessionId,
        }),
      });
      useCartStore.getState().clearCart();
      navigate(`/checkout/success?session_id=${encodeURIComponent(sessionId)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete demo payment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-12">
      <div className="rounded-2xl border border-[#153534]/12 bg-white p-8 shadow-xs">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#E9EFEA] px-3 py-1 text-xs font-semibold text-[#153534]">
          <span>{provider} Demo Checkout</span>
        </div>

        <h1 className="font-serif text-3xl text-[#153534]">
          Complete your {provider} demo order
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4E5653]">
          Live {provider} merchant credentials are not connected in this local sandbox, so this
          screen lets you simulate a verified webhook callback and unlock instant e-book downloads
          and active CIC membership.
        </p>

        <dl className="mt-6 space-y-2 rounded-xl border border-[#153534]/12 bg-[#F7F9F8] p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#4E5653]">Order Reference</dt>
            <dd className="font-mono font-semibold text-[#153534]">#{orderId || 'N/A'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#4E5653]">Payment Gateway</dt>
            <dd className="font-medium text-[#222927]">{provider} (Local Sandbox)</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#4E5653]">Session ID</dt>
            <dd className="max-w-[220px] truncate font-mono text-xs text-[#4E5653]">
              {sessionId || 'N/A'}
            </dd>
          </div>
        </dl>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#B54E33]/30 bg-red-50 px-4 py-3 text-sm text-[#B54E33]"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleConfirmPayment}
            disabled={submitting}
            className="flex-1 rounded-full bg-[#B54E33] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9D4129] disabled:opacity-60 cursor-pointer transition-colors"
          >
            {submitting ? 'Confirming webhook…' : `Simulate ${provider} Payment`}
          </button>
          <Link
            to="/checkout/cancelled"
            className="rounded-full border border-[#153534]/25 bg-white px-5 py-3 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8] transition-colors"
          >
            Cancel
          </Link>
        </div>
      </div>
    </section>
  );
}

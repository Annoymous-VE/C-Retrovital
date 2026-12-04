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
      <div className="surface-card p-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
          <span>{provider} Demo Checkout</span>
        </div>

        <h1 className="font-serif text-3xl text-brand-950">
          Complete your {provider} demo order
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-700">
          Live {provider} merchant credentials are not connected in this local sandbox, so this
          screen lets you simulate a verified webhook callback and unlock instant e-book downloads
          and active CIC membership.
        </p>

        <dl className="mt-6 space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-neutral-600">Order Reference</dt>
            <dd className="font-mono font-semibold text-neutral-900">#{orderId || 'N/A'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-600">Payment Gateway</dt>
            <dd className="font-medium text-neutral-900">{provider} (Local Sandbox)</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-600">Session ID</dt>
            <dd className="max-w-[220px] truncate font-mono text-xs text-neutral-700">
              {sessionId || 'N/A'}
            </dd>
          </div>
        </dl>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleConfirmPayment}
            disabled={submitting}
            className="btn-primary flex-1 justify-center disabled:opacity-60"
          >
            {submitting ? 'Confirming webhook...' : `Simulate ${provider} Payment`}
          </button>
          <Link to="/checkout/cancelled" className="btn-outline">
            Cancel
          </Link>
        </div>
      </div>
    </section>
  );
}

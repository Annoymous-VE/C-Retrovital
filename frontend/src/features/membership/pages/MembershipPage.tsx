import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useAuthStore } from '../../auth/authStore';
import { useCartStore } from '../../cart/cartStore';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';

interface MembershipPlan {
  id: number;
  name: string;
  slug: string;
  description: string;
  price_pence: number;
  currency: string;
  interval: string;
}

interface Subscription {
  status: string;
}

export function MembershipPage() {
  const { token } = useAuthStore();
  const addMembership = useCartStore((s) => s.addMembership);

  const [plan, setPlan] = useState<MembershipPlan | null>(null);
  const [subStatus, setSubStatus] = useState<string>('inactive');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'netbanking' | 'card'>('upi');
  const [subscribing, setSubscribing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const requests: [Promise<MembershipPlan>, Promise<Subscription | null>] = [
      apiFetch<MembershipPlan>('/membership/plan'),
      token ? apiFetch<Subscription | null>('/membership/status', {}, token) : Promise.resolve(null),
    ];

    Promise.all(requests)
      .then(([planData, subData]) => {
        setPlan(planData);
        if (subData?.status) setSubStatus(subData.status);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <LoadingState message="Loading membership…" />;
  if (error || !plan) return <ErrorState message={error || 'Membership plan unavailable.'} />;

  const isActive = subStatus === 'active';

  const handleSubscribeNow = async () => {
    if (!token) return;
    setSubscribing(true);
    setError(null);
    try {
      const updated = await apiFetch<Subscription>(
        '/membership/subscribe',
        { method: 'POST' },
        token,
      );
      setSubStatus(updated.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-3">
        <span className="inline-block rounded-full bg-[#D6B979]/30 px-3.5 py-1 text-xs font-semibold text-[#183B3A]">
          Proposed Demo Benefits — Pending Client Approval
        </span>
        <h1 className="font-serif text-4xl text-[#183B3A]">Join from anywhere</h1>
        <p className="text-[#343A38]/85 max-w-xl mx-auto">{plan.description}</p>
      </div>

      <div className="rounded-2xl bg-[#183B3A] text-[#F5F0E6] p-8 sm:p-10 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#F5F0E6]/15 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D6B979]">
              Monthly Membership
            </p>
            <h2 className="font-serif text-2xl text-[#F5F0E6] mt-1">{plan.name}</h2>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-4xl text-[#F5F0E6] tabular-nums">
              {formatGbp(plan.price_pence)}
            </span>
            <span className="text-sm text-[#F5F0E6]/75">/ {plan.interval}</span>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-base text-[#D6B979]">
            What&apos;s included in the prototype:
          </h3>
          <ul className="space-y-2.5 text-sm text-[#F5F0E6]/90">
            <li className="flex items-start gap-2.5">
              <span className="text-[#D6B979]">•</span>
              <span>
                <strong>Members-only digital library:</strong> Access to 3 bonus guides curated by
                Retrovital.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#D6B979]">•</span>
              <span>
                <strong>Early access to selected e-books:</strong> Read designated upcoming e-books
                before their public release date.
              </span>
            </li>
          </ul>
        </div>

        {isActive ? (
          <div className="rounded-xl bg-[#F5F0E6]/10 border border-[#D6B979]/40 p-5 space-y-3">
            <p className="text-sm font-semibold text-[#D6B979]">
              ✓ Your Membership is ACTIVE
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/account"
                className="rounded-full bg-[#F5F0E6] px-5 py-2 text-sm font-semibold text-[#183B3A] hover:bg-white"
              >
                Back to Profile (ACTIVE)
              </Link>
              <Link
                to="/member-area"
                className="rounded-full bg-[#D77D61] px-5 py-2 text-sm font-semibold text-white hover:bg-[#D77D61]/90"
              >
                Open Member Library →
              </Link>
            </div>
          </div>
        ) : !token ? (
          <div className="space-y-3 pt-2">
            <Link
              to="/login?redirect=/membership"
              className="block w-full text-center rounded-full bg-[#D77D61] px-6 py-3 font-semibold text-white hover:bg-[#D77D61]/90 transition-colors"
            >
              Log in to Subscribe ({formatGbp(plan.price_pence)}/mo)
            </Link>
          </div>
        ) : (
          <div className="space-y-4 pt-2 border-t border-[#F5F0E6]/15">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D6B979]">
                Select Payment Option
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
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                      paymentMethod === m.id
                        ? 'border-[#D6B979] bg-[#D6B979] text-[#183B3A]'
                        : 'border-[#F5F0E6]/25 bg-transparent text-[#F5F0E6] hover:border-[#F5F0E6]/50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={subscribing}
                onClick={handleSubscribeNow}
                className="flex-1 rounded-full bg-[#D77D61] px-6 py-3 font-semibold text-white hover:bg-[#D77D61]/90 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {subscribing
                  ? 'Activating Membership…'
                  : `Subscribe Now (${formatGbp(plan.price_pence)}/mo)`}
              </button>
              <button
                type="button"
                onClick={() => addMembership({ name: plan.name, price_pence: plan.price_pence })}
                className="rounded-full border border-[#F5F0E6]/30 px-5 py-3 text-sm font-semibold text-[#F5F0E6] hover:bg-[#F5F0E6]/10 transition-colors cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

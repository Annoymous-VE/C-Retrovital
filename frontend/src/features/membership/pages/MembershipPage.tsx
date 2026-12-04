import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useAuthStore } from '../../auth/authStore';
import { useCartStore } from '../../cart/cartStore';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { BorderGlowCard } from '../../../components/motion/BorderGlowCard';
import { ShinyText } from '../../../components/motion/ShinyText';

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
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const navigate = useNavigate();

  const [plan, setPlan] = useState<MembershipPlan | null>(null);
  const [subStatus, setSubStatus] = useState<string>('inactive');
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

  const handleCheckoutMembership = () => {
    addMembership({ name: plan.name, price_pence: plan.price_pence });
    closeDrawer();
    navigate('/cart');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-3">
        <span className="inline-block rounded-full bg-[#D6B979]/35 px-3.5 py-1 text-xs font-semibold text-[#153534]">
          Proposed Demo Benefits — Pending Client Approval
        </span>
        <h1 className="font-serif text-4xl text-[#153534]">Become a Retrovital Member</h1>
        <p className="text-[#4E5653] max-w-xl mx-auto">{plan.description}</p>
      </div>

      <BorderGlowCard className="shadow-xl" innerClassName="gradient-forest-rich text-[#FAF7F1] p-8 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#FAF7F1]/15 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider">
              <ShinyText text="Monthly Membership" />
            </p>
            <h2 className="font-serif text-2xl text-[#FAF7F1] mt-1">{plan.name}</h2>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-4xl text-[#FAF7F1] tabular-nums">
              {formatGbp(plan.price_pence)}
            </span>
            <span className="text-sm text-[#FAF7F1]/80">/ {plan.interval}</span>
          </div>
        </div>

        <div className="space-y-3 glass-surface-dark rounded-2xl p-5">
          <h3 className="font-semibold text-base text-[#D6B979]">
            What&apos;s included in the prototype:
          </h3>
          <ul className="space-y-2.5 text-sm text-[#FAF7F1]/90">
            <li className="flex items-start gap-2.5">
              <span className="text-[#D6B979]" aria-hidden="true">•</span>
              <span>
                <strong>Members-only digital library:</strong> Access to curated bonus guides on
                mental health, study strategies, and community support.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#D6B979]" aria-hidden="true">•</span>
              <span>
                <strong>Early access to selected e-books:</strong> Download designated upcoming
                guides ahead of their public release date.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#D6B979]" aria-hidden="true">•</span>
              <span>
                <strong>Sustains open-access resources:</strong> Supports Retrovital&apos;s free
                educational guides and UK awareness publishing.
              </span>
            </li>
          </ul>
        </div>

        {isActive ? (
          <div className="rounded-xl bg-[#FAF7F1]/10 border border-[#D6B979]/40 p-5 space-y-3">
            <p className="text-sm font-semibold text-[#D6B979]">
              ✓ Your Membership is ACTIVE
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/account"
                className="rounded-full bg-[#FAF7F1] px-5 py-2 text-sm font-semibold text-[#153534] hover:bg-white"
              >
                View My Account
              </Link>
              <Link
                to="/member-area"
                className="rounded-full bg-[#B54E33] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9D4129]"
              >
                Open Member Library →
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4 pt-2 border-t border-[#FAF7F1]/15">
            <p className="text-xs text-[#FAF7F1]/80">
              Processed securely via unified UK Stripe or PayPal checkout. You can pair this
              membership with £1.99 e-books in the same basket. Cancel anytime.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCheckoutMembership}
                className="flex-1 rounded-full bg-[#B54E33] px-6 py-3 text-sm font-semibold text-white hover:bg-[#9D4129] transition-colors cursor-pointer"
              >
                Subscribe Now ({formatGbp(plan.price_pence)}/mo) →
              </button>
              <button
                type="button"
                onClick={() => addMembership({ name: plan.name, price_pence: plan.price_pence })}
                className="rounded-full border border-[#FAF7F1]/35 px-5 py-3 text-sm font-semibold text-[#FAF7F1] hover:bg-[#FAF7F1]/10 transition-colors cursor-pointer"
              >
                Add to Basket
              </button>
            </div>
          </div>
        )}
      </BorderGlowCard>
    </div>
  );
}

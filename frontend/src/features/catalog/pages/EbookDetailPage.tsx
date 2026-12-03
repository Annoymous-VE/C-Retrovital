import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useCartStore } from '../../cart/cartStore';
import { BookCover } from '../../../components/common/BookCover';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';
import type { Ebook } from './StorePage';

export function EbookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addEbook, addMembership } = useCartStore();

  useEffect(() => {
    if (!slug) return;
    apiFetch<Ebook>(`/ebooks/${slug}`)
      .then(setEbook)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingState message="Loading e-book…" />;
  if (error || !ebook) return <ErrorState message={error || 'E-book not found.'} />;

  return (
    <div className="space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-[#343A38]/75">
        <Link to="/store" className="text-[#183B3A] font-medium hover:underline">
          E-Book Store
        </Link>
        <span className="mx-2">/</span>
        <span>{ebook.title}</span>
      </nav>

      {/* 2-Column Amazon/Flipkart-style Product Detail Layout */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 flex justify-center">
          <BookCover
            title={ebook.title}
            topic={ebook.topic}
            coverImage={ebook.cover_image}
            isEarlyAccess={ebook.is_early_access}
            size="lg"
          />
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#183B3A]/10 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F5F0E6] px-3 py-0.5 text-xs font-semibold text-[#183B3A]">
                {ebook.topic}
              </span>
              {ebook.is_early_access && (
                <span className="rounded-full bg-[#D6B979]/30 px-3 py-0.5 text-xs font-semibold text-[#183B3A]">
                  Early Access for £4.99/mo Members
                </span>
              )}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#183B3A]">{ebook.title}</h1>
          </div>

          <p className="text-[#343A38]/90 leading-relaxed">{ebook.description}</p>

          {ebook.is_early_access && ebook.public_release_at && (
            <div className="rounded-xl bg-[#D6B979]/15 border border-[#D6B979]/40 p-4 text-sm text-[#183B3A]">
              <strong>Early access title:</strong> Public release scheduled for{' '}
              {new Intl.DateTimeFormat('en-GB').format(new Date(ebook.public_release_at))}. Active{' '}
              <Link to="/membership" className="underline font-semibold">
                Retrovital Members
              </Link>{' '}
              can download this title immediately in the Member Area.
            </div>
          )}

          {/* Purchase Box */}
          <div className="rounded-xl bg-[#F5F0E6]/70 border border-[#183B3A]/10 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-3xl font-bold text-[#183B3A] tabular-nums">
                {formatGbp(ebook.price_pence)}
              </span>
              <span className="block text-xs text-[#343A38]/75 mt-0.5">
                One-time digital purchase · Instant download after payment
              </span>
            </div>
            <button
              type="button"
              onClick={() => addEbook(ebook)}
              className="rounded-full bg-[#183B3A] px-6 py-3 font-semibold text-white hover:bg-[#183B3A]/90 cursor-pointer transition-colors"
            >
              Add to basket
            </button>
          </div>

          {/* Trust & Mission Cues */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-center text-xs text-[#343A38]/80">
            <div className="rounded-lg bg-[#F5F0E6]/50 p-3">
              <strong className="block text-[#183B3A]">Instant Access</strong>
              Download in My Account
            </div>
            <div className="rounded-lg bg-[#F5F0E6]/50 p-3">
              <strong className="block text-[#183B3A]">Secure Checkout</strong>
              Powered by Stripe
            </div>
            <div className="rounded-lg bg-[#F5F0E6]/50 p-3">
              <strong className="block text-[#183B3A]">Social Mission</strong>
              Supports free resources
            </div>
          </div>
        </div>
      </div>

      {/* Membership Cross-Sell */}
      <div className="rounded-2xl bg-[#183B3A] text-[#F5F0E6] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D6B979]">
            Pair with Membership
          </p>
          <h2 className="font-serif text-2xl text-[#F5F0E6]">
            Get early access + members-only guides for £4.99/month
          </h2>
        </div>
        <button
          type="button"
          onClick={() => addMembership({ name: 'Retrovital Membership', price_pence: 499 })}
          className="rounded-full bg-[#D77D61] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D77D61]/90 cursor-pointer"
        >
          Add Membership to Basket
        </button>
      </div>
    </div>
  );
}

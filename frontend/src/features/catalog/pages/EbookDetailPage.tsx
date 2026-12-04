import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useCartStore } from '../../cart/cartStore';
import { BookCover } from '../../../components/common/BookCover';
import { BookFlipPreview } from '../../../components/common/BookFlipPreview';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';
import type { Ebook } from './StorePage';

export function EbookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [viewMode, setViewMode] = useState<'flip' | '2d'>('flip');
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

  const handleAdd = () => {
    addEbook(ebook);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2000);
  };

  return (
    <div className="space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-[#4E5653]">
        <Link to="/store" className="text-[#153534] font-medium hover:underline">
          E-Book Store
        </Link>
        <span className="mx-2">/</span>
        <span>{ebook.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-3">
          {viewMode === 'flip' ? (
            <BookFlipPreview
              title={ebook.title}
              topic={ebook.topic}
              shortDescription={ebook.short_description}
              description={ebook.description}
              priceLabel={formatGbp(ebook.price_pence)}
              isEarlyAccess={ebook.is_early_access}
            />
          ) : (
            <div className="rounded-3xl border border-[#153534]/12 bg-white p-8 flex justify-center shadow-xs">
              <BookCover
                title={ebook.title}
                topic={ebook.topic}
                coverImage={ebook.cover_image}
                isEarlyAccess={ebook.is_early_access}
                size="lg"
              />
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('flip')}
              aria-pressed={viewMode === 'flip'}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                viewMode === 'flip'
                  ? 'bg-[#153534] text-white'
                  : 'bg-white border border-[#153534]/20 text-[#153534]'
              }`}
            >
              Page-Flip Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              aria-pressed={viewMode === '2d'}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                viewMode === '2d'
                  ? 'bg-[#153534] text-white'
                  : 'bg-white border border-[#153534]/20 text-[#153534]'
              }`}
            >
              2D Cover
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#153534]/12 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#E9EFEA] px-3 py-0.5 text-xs font-semibold text-[#153534]">
                {ebook.topic}
              </span>
              <span className="rounded-full border border-[#153534]/15 px-3 py-0.5 text-xs font-medium text-[#4E5653]">
                Digital · Instant Download
              </span>
              {ebook.is_early_access && (
                <span className="rounded-full bg-[#D6B979]/35 px-3 py-0.5 text-xs font-semibold text-[#153534]">
                  Early Access for £4.99/mo Members
                </span>
              )}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#153534]">{ebook.title}</h1>
          </div>

          <p className="text-[#222927] leading-relaxed">{ebook.description}</p>

          {ebook.is_early_access && ebook.public_release_at && (
            <div className="rounded-xl bg-[#D6B979]/20 border border-[#8A6820]/30 p-4 text-sm text-[#153534]">
              <strong>Early access title:</strong> Public release scheduled for{' '}
              {new Intl.DateTimeFormat('en-GB').format(new Date(ebook.public_release_at))}. Active{' '}
              <Link to="/membership" className="underline font-semibold">
                Retrovital Members
              </Link>{' '}
              can download this title immediately in the Member Library.
            </div>
          )}

          {/* Purchase Box */}
          <div className="rounded-xl bg-[#F7F9F8] border border-[#153534]/12 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-3xl font-bold text-[#153534] tabular-nums">
                {formatGbp(ebook.price_pence)}
              </span>
              <span className="block text-xs text-[#4E5653] mt-0.5">
                One-time digital purchase · Instant access in My Account
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className={`rounded-full px-6 py-3 text-sm font-semibold text-white cursor-pointer transition-colors ${
                  addedFeedback ? 'bg-[#2C6E49]' : 'bg-[#153534] hover:bg-[#B54E33]'
                }`}
              >
                {addedFeedback ? 'Added to Basket ✓' : 'Add to Basket'}
              </button>
              <Link
                to="/cart"
                className="rounded-full border border-[#153534]/25 bg-white px-4 py-3 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8]"
              >
                Go to Checkout
              </Link>
            </div>
          </div>

          {/* Concrete Digital Publishing Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-center text-xs text-[#4E5653]">
            <div className="rounded-lg bg-[#F7F9F8] p-3">
              <strong className="block text-[#153534]">Format</strong>
              Lightweight Digital Guide
            </div>
            <div className="rounded-lg bg-[#F7F9F8] p-3">
              <strong className="block text-[#153534]">Delivery</strong>
              Instant in My Account
            </div>
            <div className="rounded-lg bg-[#F7F9F8] p-3">
              <strong className="block text-[#153534]">Payment</strong>
              Stripe UK Checkout
            </div>
            <div className="rounded-lg bg-[#F7F9F8] p-3">
              <strong className="block text-[#153534]">Mission</strong>
              Sustains Free Hub
            </div>
          </div>
        </div>
      </div>

      {/* Membership Cross-Sell */}
      <div className="rounded-2xl bg-[#153534] text-[#FAF7F1] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D6B979]">
            Pair with Membership
          </p>
          <h2 className="font-serif text-2xl text-[#FAF7F1]">
            Get early access + members-only guides for £4.99/month
          </h2>
        </div>
        <button
          type="button"
          onClick={() => addMembership({ name: 'Retrovital Membership', price_pence: 499 })}
          className="rounded-full bg-[#B54E33] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9D4129] cursor-pointer transition-colors"
        >
          Add Membership to Basket
        </button>
      </div>
    </div>
  );
}

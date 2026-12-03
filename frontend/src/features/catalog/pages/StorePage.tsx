import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useCartStore } from '../../cart/cartStore';
import { BookCover } from '../../../components/common/BookCover';
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/StatusStates';

export interface Ebook {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  price_pence: number;
  currency: string;
  cover_image: string;
  topic: string;
  is_early_access: boolean;
  public_release_at: string | null;
  created_at: string;
}

const TOPICS = ['All', 'Mental Health', 'Education', 'Community'];

type FreshnessFilter = 'all' | 'latest' | 'recent' | 'oldest';
type PriceRangeFilter = 'all' | 'under-2' | '2-to-3' | 'over-3';
type SortOption = 'newest' | 'oldest' | 'price-asc' | 'price-desc';

const FRESHNESS_OPTIONS: { value: FreshnessFilter; label: string }[] = [
  { value: 'all', label: 'Any date' },
  { value: 'latest', label: 'Latest (≤ 7 days)' },
  { value: 'recent', label: 'Added recently (≤ 30 days)' },
  { value: 'oldest', label: 'Oldest (30+ days)' },
];

const PRICE_RANGE_OPTIONS: { value: PriceRangeFilter; label: string }[] = [
  { value: 'all', label: 'All prices' },
  { value: 'under-2', label: 'Under £2.00' },
  { value: '2-to-3', label: '£2.00 – £3.00' },
  { value: 'over-3', label: 'Over £3.00' },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Freshness: Newest first' },
  { value: 'oldest', label: 'Freshness: Oldest first' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export function StorePage() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedTopic = searchParams.get('topic') || 'All';
  const freshness = (searchParams.get('freshness') as FreshnessFilter) || 'all';
  const priceRange = (searchParams.get('price') as PriceRangeFilter) || 'all';
  const sortBy = (searchParams.get('sort') as SortOption) || 'newest';
  const searchQuery = (searchParams.get('q') || '').trim().toLowerCase();

  const { items: cartItems, addEbook } = useCartStore();

  useEffect(() => {
    apiFetch<Ebook[]>('/ebooks')
      .then(setEbooks)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const updateParam = (key: string, value: string, defaultValue: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedTopic !== 'All' ||
    freshness !== 'all' ||
    priceRange !== 'all' ||
    sortBy !== 'newest' ||
    Boolean(searchQuery);

  const filteredAndSorted = useMemo(() => {
    const nowMs = Date.now();
    const dayMs = 1000 * 60 * 60 * 24;

    const list = ebooks.filter((ebook) => {
      // 1. Category / Topic
      if (selectedTopic !== 'All' && ebook.topic !== selectedTopic) {
        return false;
      }

      // 2. Search query
      if (
        searchQuery &&
        !ebook.title.toLowerCase().includes(searchQuery) &&
        !ebook.short_description.toLowerCase().includes(searchQuery) &&
        !ebook.topic.toLowerCase().includes(searchQuery)
      ) {
        return false;
      }

      // 3. Freshness
      const ageDays = (nowMs - new Date(ebook.created_at).getTime()) / dayMs;
      if (freshness === 'latest' && ageDays > 7) return false;
      if (freshness === 'recent' && ageDays > 30) return false;
      if (freshness === 'oldest' && ageDays <= 30) return false;

      // 4. Price range
      if (priceRange === 'under-2' && ebook.price_pence >= 200) return false;
      if (priceRange === '2-to-3' && (ebook.price_pence < 200 || ebook.price_pence > 300)) {
        return false;
      }
      if (priceRange === 'over-3' && ebook.price_pence <= 300) return false;

      return true;
    });

    // 5. Sort order
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price_pence - b.price_pence;
      if (sortBy === 'price-desc') return b.price_pence - a.price_pence;
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [ebooks, selectedTopic, searchQuery, freshness, priceRange, sortBy]);

  if (loading) return <LoadingState message="Loading e-books…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="font-serif text-4xl sm:text-5xl text-[#183B3A]">
          Discover thoughtfully curated guides for every reader.
        </h1>
        <p className="text-sm sm:text-base text-[#343A38]/80">
          Explorations into mental health, education, and community — instant digital downloads.
        </p>
      </div>

      {/* Multi-Filter Controls */}
      <section
        aria-label="Filter and sort e-books"
        className="rounded-2xl border border-[#183B3A]/10 bg-white p-4 sm:p-5 space-y-4 shadow-xs"
      >
        {/* Row 1: Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
            {TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => updateParam('topic', topic, 'All')}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  selectedTopic === topic
                    ? 'bg-[#183B3A] text-white'
                    : 'bg-[#F5F0E6]/70 border border-[#183B3A]/15 text-[#343A38] hover:border-[#183B3A]/40'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          <span className="text-xs sm:text-sm font-medium text-[#343A38]/75 tabular-nums">
            Showing {filteredAndSorted.length} of {ebooks.length} titles
          </span>
        </div>

        {/* Row 2: Freshness + Price Range + Sort Order */}
        <div className="grid gap-3 sm:grid-cols-3 pt-3 border-t border-stone-100">
          <div>
            <label htmlFor="filter-freshness" className="block text-xs font-semibold text-[#183B3A] mb-1">
              Freshness
            </label>
            <select
              id="filter-freshness"
              value={freshness}
              onChange={(e) => updateParam('freshness', e.target.value, 'all')}
              className="w-full rounded-lg border border-[#183B3A]/20 bg-[#FAF8F4] px-3 py-2 text-sm text-[#343A38]"
            >
              {FRESHNESS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-price" className="block text-xs font-semibold text-[#183B3A] mb-1">
              Price Range
            </label>
            <select
              id="filter-price"
              value={priceRange}
              onChange={(e) => updateParam('price', e.target.value, 'all')}
              className="w-full rounded-lg border border-[#183B3A]/20 bg-[#FAF8F4] px-3 py-2 text-sm text-[#343A38]"
            >
              {PRICE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-sort" className="block text-xs font-semibold text-[#183B3A] mb-1">
              Sort Order
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value, 'newest')}
              className="w-full rounded-lg border border-[#183B3A]/20 bg-[#FAF8F4] px-3 py-2 text-sm text-[#343A38]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {searchQuery && (
              <span className="rounded-full bg-[#D77D61]/15 px-3 py-1 text-xs font-semibold text-[#D77D61]">
                Search: &ldquo;{searchQuery}&rdquo;
              </span>
            )}
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-semibold text-[#D77D61] hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </section>

      {filteredAndSorted.length === 0 ? (
        <EmptyState message="No e-books match your combined filters. Try resetting filters to see all titles." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAndSorted.map((ebook) => {
            const inCart = cartItems.find((i) => i.id === `ebook-${ebook.id}`);
            const ageDays = (Date.now() - new Date(ebook.created_at).getTime()) / (1000 * 60 * 60 * 24);
            const isNew = ageDays <= 14;

            return (
              <article
                key={ebook.id}
                className="group rounded-2xl border border-[#183B3A]/8 bg-[#FAF8F4] p-5 flex flex-col justify-between transition-colors hover:bg-white hover:border-[#183B3A]/20"
              >
                {/* Top row: Badge + ↗ Detail link */}
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                      ebook.is_early_access
                        ? 'bg-[#D6B979] text-[#183B3A]'
                        : isNew
                          ? 'bg-[#D77D61] text-white'
                          : 'bg-[#183B3A]/10 text-[#183B3A]'
                    }`}
                  >
                    {ebook.is_early_access ? 'Early Access' : isNew ? 'New' : ebook.topic}
                  </span>

                  <Link
                    to={`/store/${ebook.slug}`}
                    aria-label={`View details for ${ebook.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#183B3A]/10 text-[#183B3A] hover:bg-[#183B3A] hover:text-white transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H9M17 7v8" />
                    </svg>
                  </Link>
                </div>

                {/* Centered Book Cover */}
                <Link to={`/store/${ebook.slug}`} className="my-7 flex justify-center">
                  <BookCover
                    title={ebook.title}
                    topic={ebook.topic}
                    coverImage={ebook.cover_image}
                    isEarlyAccess={ebook.is_early_access}
                  />
                </Link>

                {/* Bottom row: Title + Price + Quick Add */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <h2 className="min-w-0 truncate text-sm font-medium text-[#343A38] font-sans">
                    <Link to={`/store/${ebook.slug}`} className="hover:text-[#183B3A] hover:underline">
                      {ebook.title}
                    </Link>
                  </h2>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-semibold text-[#183B3A] tabular-nums">
                      {formatGbp(ebook.price_pence)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addEbook(ebook)}
                      aria-label={`Add ${ebook.title} to basket`}
                      className="rounded-full bg-[#183B3A] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#D77D61] transition-colors cursor-pointer"
                    >
                      {inCart ? `+ (${inCart.quantity})` : '+ Add'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

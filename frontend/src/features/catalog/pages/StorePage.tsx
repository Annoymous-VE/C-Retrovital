import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useCartStore } from '../../cart/cartStore';
import { BookCover } from '../../../components/common/BookCover';
import { ImpactOpenAccessRibbon } from '../../../components/common/ImpactOpenAccessRibbon';
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { TiltedCard } from '../../../components/motion/TiltedCard';

const BookFlipPreview = lazy(() =>
  import('../../../components/common/BookFlipPreview').then((m) => ({
    default: m.BookFlipPreview,
  })),
);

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
type SortOption = 'newest' | 'oldest' | 'title-asc';

const FRESHNESS_OPTIONS: { value: FreshnessFilter; label: string }[] = [
  { value: 'all', label: 'Any release date' },
  { value: 'latest', label: 'Latest (≤ 7 days)' },
  { value: 'recent', label: 'Added recently (≤ 30 days)' },
  { value: 'oldest', label: 'Earlier archive (30+ days)' },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title-asc', label: 'Title: A to Z' },
];

export function StorePage() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
  const [previewBook, setPreviewBook] = useState<Ebook | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedTopic = searchParams.get('topic') || 'All';
  const freshness = (searchParams.get('freshness') as FreshnessFilter) || 'all';
  const sortBy = (searchParams.get('sort') as SortOption) || 'newest';
  const searchQuery = searchParams.get('q') || '';

  const { items: cartItems, addEbook } = useCartStore();

  useEffect(() => {
    apiFetch<Ebook[]>('/ebooks')
      .then(setEbooks)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && previewBook) {
        setPreviewBook(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewBook]);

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
    sortBy !== 'newest' ||
    Boolean(searchQuery.trim());

  const filteredAndSorted = useMemo(() => {
    const nowMs = Date.now();
    const dayMs = 1000 * 60 * 60 * 24;
    const q = searchQuery.trim().toLowerCase();

    const list = ebooks.filter((ebook) => {
      if (selectedTopic !== 'All' && ebook.topic !== selectedTopic) {
        return false;
      }

      if (
        q &&
        !ebook.title.toLowerCase().includes(q) &&
        !ebook.short_description.toLowerCase().includes(q) &&
        !ebook.topic.toLowerCase().includes(q)
      ) {
        return false;
      }

      const ageDays = (nowMs - new Date(ebook.created_at).getTime()) / dayMs;
      if (freshness === 'latest' && ageDays > 7) return false;
      if (freshness === 'recent' && ageDays > 30) return false;
      if (freshness === 'oldest' && ageDays <= 30) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [ebooks, selectedTopic, searchQuery, freshness, sortBy]);

  const handleAdd = (ebook: Ebook) => {
    addEbook(ebook);
    setRecentlyAddedId(ebook.id);
    window.setTimeout(() => setRecentlyAddedId((prev) => (prev === ebook.id ? null : prev)), 1800);
  };

  if (loading) return <LoadingState message="Loading e-books…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B54E33]">
          Digital Publishing Storefront
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#153534]">
          Thoughtfully curated guides for £1.99.
        </h1>
        <p className="text-sm sm:text-base text-[#4E5653]">
          Instant digital downloads across mental health, education, and community. Built on a
          modular catalogue ready for future &ldquo;Buy One, Fund One&rdquo; physical editions.
        </p>
      </div>

      <ImpactOpenAccessRibbon context="store" />

      {/* Streamlined Multi-Filter & Visible Search Bar */}
      <section
        aria-label="Search, filter and sort e-books"
        className="rounded-2xl glass-surface-light p-4 sm:p-5 space-y-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Topic filter">
            {TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                aria-pressed={selectedTopic === topic}
                onClick={() => updateParam('topic', topic, 'All')}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  selectedTopic === topic
                    ? 'bg-[#153534] text-white'
                    : 'bg-[#F7F9F8] border border-[#153534]/15 text-[#222927] hover:border-[#153534]/40'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          <span className="text-xs sm:text-sm font-medium text-[#4E5653] tabular-nums" aria-live="polite">
            Showing {filteredAndSorted.length} of {ebooks.length} titles
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 pt-3 border-t border-stone-100">
          <div>
            <label htmlFor="store-search" className="block text-xs font-semibold text-[#153534] mb-1">
              Search titles
            </label>
            <input
              id="store-search"
              type="search"
              value={searchQuery}
              onChange={(e) => updateParam('q', e.target.value, '')}
              placeholder="e.g. study, calm, wellbeing…"
              className="w-full rounded-lg border border-[#153534]/20 bg-white px-3 py-2 text-sm text-[#222927] placeholder:text-[#4E5653]"
            />
          </div>

          <div>
            <label htmlFor="filter-freshness" className="block text-xs font-semibold text-[#153534] mb-1">
              Release window
            </label>
            <select
              id="filter-freshness"
              value={freshness}
              onChange={(e) => updateParam('freshness', e.target.value, 'all')}
              className="w-full rounded-lg border border-[#153534]/20 bg-white px-3 py-2 text-sm text-[#222927]"
            >
              {FRESHNESS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-sort" className="block text-xs font-semibold text-[#153534] mb-1">
              Sort order
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value, 'newest')}
              className="w-full rounded-lg border border-[#153534]/20 bg-white px-3 py-2 text-sm text-[#222927]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {searchQuery.trim() && (
              <span className="rounded-full bg-[#B54E33]/10 px-3 py-1 text-xs font-semibold text-[#B54E33]">
                Search: &ldquo;{searchQuery.trim()}&rdquo;
              </span>
            )}
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-semibold text-[#B54E33] hover:underline cursor-pointer"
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
            const justAdded = recentlyAddedId === ebook.id;
            const ageDays = (Date.now() - new Date(ebook.created_at).getTime()) / (1000 * 60 * 60 * 24);
            const isNew = ageDays <= 14;

            return (
              <TiltedCard key={ebook.id} maxTiltDeg={5}>
                <article
                  className="group h-full rounded-2xl border border-[#153534]/12 bg-white p-5 flex flex-col justify-between transition-colors hover:border-[#153534]/35 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                        ebook.is_early_access
                          ? 'bg-[#D6B979]/35 text-[#153534]'
                          : isNew
                            ? 'bg-[#B54E33] text-white'
                            : 'bg-[#E9EFEA] text-[#153534]'
                      }`}
                    >
                      {ebook.is_early_access ? 'Early Access' : isNew ? 'New' : ebook.topic}
                    </span>

                    <button
                      type="button"
                      onClick={() => setPreviewBook(ebook)}
                      className="rounded-full border border-[#153534]/20 bg-[#F7F9F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#153534] hover:bg-[#153534] hover:text-white transition-colors cursor-pointer"
                    >
                      Flip Preview
                    </button>
                  </div>

                  <Link to={`/store/${ebook.slug}`} className="my-6 flex justify-center">
                    <BookCover
                      title={ebook.title}
                      topic={ebook.topic}
                      coverImage={ebook.cover_image}
                      isEarlyAccess={ebook.is_early_access}
                    />
                  </Link>

                  <div className="space-y-3 pt-3 border-t border-stone-100">
                    <div>
                      <h2 className="text-base font-semibold text-[#153534] font-sans line-clamp-2">
                        <Link to={`/store/${ebook.slug}`} className="hover:underline">
                          {ebook.title}
                        </Link>
                      </h2>
                      <p className="mt-1 text-xs text-[#4E5653] line-clamp-2">
                        {ebook.short_description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-base font-bold text-[#153534] tabular-nums">
                        {formatGbp(ebook.price_pence)}
                      </span>
                      <div className="flex items-center gap-2">
                        {inCart && (
                          <Link
                            to="/cart"
                            className="text-xs font-semibold text-[#153534] underline hover:text-[#B54E33]"
                          >
                            View Basket
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAdd(ebook)}
                          aria-label={`Add ${ebook.title} to basket`}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer ${
                            justAdded
                              ? 'bg-[#2C6E49]'
                              : 'bg-[#153534] hover:bg-[#B54E33]'
                          }`}
                        >
                          {justAdded ? 'Added ✓' : inCart ? `+ (${inCart.quantity})` : '+ Add'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </TiltedCard>
            );
          })}
        </div>
      )}

      {/* STPageFlip Quick-Preview Modal */}
      {previewBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Page-flip preview of ${previewBook.title}`}
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setPreviewBook(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#F7F9F8] p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
                  {previewBook.topic}
                </p>
                <h2 className="font-serif text-xl text-[#153534] truncate">{previewBook.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewBook(null)}
                aria-label="Close preview"
                className="rounded-full p-2 text-[#222927] hover:bg-[#153534]/10 cursor-pointer shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <Suspense fallback={<LoadingState message="Loading page-flip preview…" size="sm" />}>
              <BookFlipPreview
                title={previewBook.title}
                topic={previewBook.topic}
                shortDescription={previewBook.short_description}
                description={previewBook.description}
                priceLabel={formatGbp(previewBook.price_pence)}
                isEarlyAccess={previewBook.is_early_access}
              />
            </Suspense>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Link
                to={`/store/${previewBook.slug}`}
                onClick={() => setPreviewBook(null)}
                className="text-sm font-semibold text-[#153534] hover:underline"
              >
                Open Full Book Page →
              </Link>
              <button
                type="button"
                onClick={() => {
                  handleAdd(previewBook);
                  setPreviewBook(null);
                }}
                className="rounded-full bg-[#B54E33] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9D4129] cursor-pointer"
              >
                Add to Basket ({formatGbp(previewBook.price_pence)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

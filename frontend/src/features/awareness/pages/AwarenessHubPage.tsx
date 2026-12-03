import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { useSavedArticlesStore } from '../savedArticlesStore';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Article {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  author_name: string;
  cover_image: string;
  published_at: string;
  category: Category;
}

function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).length;
  const mins = Math.max(2, Math.ceil(words / 45));
  return `${mins} min read`;
}

export function AwarenessHubPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const { saved, toggleSave } = useSavedArticlesStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get('category') || '';

  useEffect(() => {
    apiFetch<Category[]>('/articles/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = selectedCategory ? `?category=${encodeURIComponent(selectedCategory)}` : '';
    apiFetch<Article[]>(`/articles${query}`)
      .then(setArticles)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  const selectCategory = (slug: string) => {
    if (!slug) {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Medium-style horizontal category tab bar */}
      <div
        className="flex items-center gap-6 border-b border-[#183B3A]/10 overflow-x-auto"
        role="tablist"
        aria-label="Filter articles by category"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === ''}
          onClick={() => selectCategory('')}
          className={`pb-3.5 text-sm whitespace-nowrap cursor-pointer transition-colors border-b-2 ${
            selectedCategory === ''
              ? 'border-[#183B3A] text-[#183B3A] font-semibold'
              : 'border-transparent text-[#343A38]/70 hover:text-[#183B3A]'
          }`}
        >
          For you
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.slug}
            onClick={() => selectCategory(cat.slug)}
            className={`pb-3.5 text-sm whitespace-nowrap cursor-pointer transition-colors border-b-2 ${
              selectedCategory === cat.slug
                ? 'border-[#183B3A] text-[#183B3A] font-semibold'
                : 'border-transparent text-[#343A38]/70 hover:text-[#183B3A]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading articles…" />
      ) : error ? (
        <div className="pt-6">
          <ErrorState message={error} />
        </div>
      ) : articles.length === 0 ? (
        <div className="pt-6">
          <EmptyState message="No articles found in this category." />
        </div>
      ) : (
        <div className="divide-y divide-[#183B3A]/10">
          {articles.map((article) => {
            const isSaved = saved.some((s) => s.id === article.id);
            const dateLabel = new Intl.DateTimeFormat('en-GB', {
              month: 'short',
              day: 'numeric',
            }).format(new Date(article.published_at));

            return (
              <article key={article.id} className="py-7 space-y-3">
                {/* Author / Publication Eyebrow (Image 1) */}
                <div className="flex items-center gap-2 text-xs text-[#343A38]/80">
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#183B3A] text-[10px] font-bold text-[#F5F0E6]"
                    aria-hidden="true"
                  >
                    R
                  </span>
                  <span>
                    In <strong className="font-medium text-[#183B3A]">{article.category.name}</strong>{' '}
                    by {article.author_name}
                  </span>
                  <span>·</span>
                  <span>{dateLabel}</span>
                </div>

                {/* Main Content + Right Thumbnail (Image 1) */}
                <div className="flex items-start justify-between gap-6 sm:gap-10">
                  <div className="flex-1 min-w-0 space-y-2">
                    <h2 className="font-sans text-lg sm:text-2xl font-bold text-[#183B3A] leading-snug">
                      <Link to={`/awareness/${article.slug}`} className="hover:underline">
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm sm:text-base text-[#343A38]/75 line-clamp-2 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>

                  {article.cover_image && (
                    <Link to={`/awareness/${article.slug}`} className="shrink-0">
                      <img
                        src={article.cover_image}
                        alt={article.title}
                        width={160}
                        height={112}
                        loading="lazy"
                        className="w-24 h-18 sm:w-40 sm:h-28 object-cover rounded"
                      />
                    </Link>
                  )}
                </div>

                {/* Bottom Action / Meta Row (Image 1) */}
                <div className="flex items-center justify-between pt-2 text-xs text-[#343A38]/70">
                  <div className="flex items-center gap-4">
                    <span className="text-[#D6B979]" aria-hidden="true">✦</span>
                    <span>{estimateReadTime(article.body)}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        toggleSave({
                          id: article.id,
                          title: article.title,
                          slug: article.slug,
                          summary: article.summary,
                          categoryName: article.category.name,
                          coverImage: article.cover_image,
                        })
                      }
                      aria-label={isSaved ? 'Remove bookmark' : 'Save article'}
                      aria-pressed={isSaved}
                      className={`p-1 rounded hover:bg-[#183B3A]/10 cursor-pointer transition-colors ${
                        isSaved ? 'text-[#183B3A]' : 'text-[#343A38]/60'
                      }`}
                    >
                      <svg
                        className="w-4 h-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                    </button>
                    <Link
                      to={`/awareness/${article.slug}`}
                      aria-label={`Read ${article.title}`}
                      className="text-xs font-medium text-[#183B3A] hover:underline"
                    >
                      Read →
                    </Link>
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

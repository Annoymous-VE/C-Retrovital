import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { buildResponsiveSrcSet, optimizeImageUrl } from '../../../lib/lowData';
import { ImpactOpenAccessRibbon } from '../../../components/common/ImpactOpenAccessRibbon';
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { AnimatedListItem } from '../../../components/motion/AnimatedList';
import {
  ArticleComposerModal,
  CreatedArticle,
} from '../components/ArticleComposerModal';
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
  const [composerOpen, setComposerOpen] = useState(false);
  const [postNotice, setPostNotice] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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

  const tabItems = [{ slug: '', name: 'All Topics' }, ...categories];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabItems.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabItems.length) % tabItems.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabItems.length - 1;
    else return;

    e.preventDefault();
    tabRefs.current[nextIndex]?.focus();
    selectCategory(tabItems[nextIndex].slug);
  };

  const handleArticleCreated = (created: CreatedArticle) => {
    if (created.is_published) {
      setArticles((prev) => {
        if (selectedCategory && created.category.slug !== selectedCategory) {
          return prev;
        }
        return [created, ...prev];
      });
      setPostNotice(`Your blog post "${created.title}" is now live in the Awareness Hub.`);
    } else {
      setPostNotice(`Your blog post "${created.title}" was submitted for editorial review.`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B54E33]">
            Editorial &amp; Wellbeing Hub
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#153534]">Awareness Hub</h1>
          <p className="text-sm sm:text-base text-[#4E5653]">
            Practical articles across Mental Health, Education, and Community—always free to read.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="rounded-full bg-[#B54E33] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#9D4129] cursor-pointer transition-colors"
        >
          + Write a Blog Post
        </button>
      </div>

      {postNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#153534]/20 bg-[#E9EFEA] px-4 py-3 text-sm text-[#153534]"
        >
          <span>{postNotice}</span>
          <button
            type="button"
            onClick={() => setPostNotice(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <ArticleComposerModal
        isOpen={composerOpen}
        onClose={() => setComposerOpen(false)}
        categories={categories}
        onCreated={handleArticleCreated}
      />

      <ImpactOpenAccessRibbon context="awareness" />

      {/* Accessible Category Tablist */}
      <div
        className="flex items-center gap-6 border-b border-[#153534]/12 overflow-x-auto"
        role="tablist"
        aria-label="Filter articles by category"
      >
        {tabItems.map((item, idx) => {
          const isSelected = selectedCategory === item.slug;
          return (
            <button
              key={item.slug || 'all'}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="awareness-article-list"
              tabIndex={isSelected ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              onClick={() => selectCategory(item.slug)}
              className={`pb-3.5 text-sm whitespace-nowrap cursor-pointer transition-colors border-b-2 ${
                isSelected
                  ? 'border-[#153534] text-[#153534] font-semibold'
                  : 'border-transparent text-[#4E5653] hover:text-[#153534]'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      <div id="awareness-article-list" role="tabpanel">
        {loading ? (
          <LoadingState message="Loading articles…" />
        ) : error ? (
          <div className="pt-4">
            <ErrorState message={error} />
          </div>
        ) : articles.length === 0 ? (
          <div className="pt-4">
            <EmptyState message="No articles found in this category." />
          </div>
        ) : (
          <div className="divide-y divide-[#153534]/10 glass-surface-light rounded-2xl px-5 sm:px-8 shadow-xs">
            {articles.map((article, index) => {
              const isSaved = saved.some((s) => s.id === article.id);
              const dateLabel = new Intl.DateTimeFormat('en-GB', {
                month: 'short',
                day: 'numeric',
              }).format(new Date(article.published_at));

              return (
                <AnimatedListItem key={`${selectedCategory}-${article.id}`} index={index}>
                  <article className="py-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#4E5653]">
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#153534] text-[10px] font-bold text-[#FAF7F1]"
                      aria-hidden="true"
                    >
                      R
                    </span>
                    <span>
                      In <strong className="font-semibold text-[#153534]">{article.category.name}</strong>{' '}
                      by {article.author_name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dateLabel}</span>
                  </div>

                  <div className="flex items-start justify-between gap-6 sm:gap-10">
                    <div className="flex-1 min-w-0 space-y-2">
                      <h2 className="font-sans text-lg sm:text-2xl font-bold text-[#153534] leading-snug">
                        <Link to={`/awareness/${article.slug}`} className="hover:underline">
                          {article.title}
                        </Link>
                      </h2>
                      <p className="text-sm sm:text-base text-[#4E5653] line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>
                    </div>

                    {article.cover_image && (
                      <Link to={`/awareness/${article.slug}`} className="shrink-0">
                        <img
                          src={optimizeImageUrl(article.cover_image, 320)}
                          srcSet={buildResponsiveSrcSet(article.cover_image, [200, 360])}
                          sizes="(max-width: 640px) 96px, 160px"
                          alt={article.title}
                          width={160}
                          height={112}
                          loading="lazy"
                          className="w-24 h-18 sm:w-40 sm:h-28 object-cover rounded-lg"
                        />
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 text-xs text-[#4E5653]">
                    <span>{estimateReadTime(article.body)}</span>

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
                        className={`p-1.5 rounded hover:bg-[#F7F9F8] cursor-pointer transition-colors ${
                          isSaved ? 'text-[#153534]' : 'text-[#4E5653]'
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
                        className="text-xs font-semibold text-[#153534] hover:text-[#B54E33] hover:underline"
                      >
                        Read article →
                      </Link>
                    </div>
                  </div>
                </article>
                </AnimatedListItem>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

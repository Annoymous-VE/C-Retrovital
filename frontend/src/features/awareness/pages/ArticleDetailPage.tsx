import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { useSavedArticlesStore } from '../savedArticlesStore';

interface ArticleDetail {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  author_name: string;
  cover_image: string;
  published_at: string;
  category: { name: string; slug: string };
}

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claps, setClaps] = useState(24);
  const [following, setFollowing] = useState(false);
  const { saved, toggleSave } = useSavedArticlesStore();

  useEffect(() => {
    if (!slug) return;
    apiFetch<ArticleDetail>(`/articles/${slug}`)
      .then(setArticle)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingState message="Loading article…" />;
  if (error || !article) return <ErrorState message={error || 'Article not found.'} />;

  const bookmarked = saved.some((s) => s.id === article.id);
  const paragraphs = article.body.split('\n\n').filter(Boolean);
  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(article.published_at));

  return (
    <article className="max-w-[680px] mx-auto space-y-6 bg-white rounded-2xl p-6 sm:p-10 border border-[#183B3A]/8 shadow-xs">
      {/* Topic Pills Row (Image 2) */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Link
          to={`/awareness?category=${article.category.slug}`}
          className="rounded-full border border-[#183B3A]/20 bg-[#F5F0E6]/60 px-3 py-1 font-medium text-[#183B3A] hover:bg-[#F5F0E6]"
        >
          {article.category.name} ✓
        </Link>
        <span className="rounded-full border border-[#183B3A]/15 px-3 py-1 text-[#343A38]/75">
          Retrovital Awareness
        </span>
      </div>

      {/* Headline & Subtitle (Image 2) */}
      <header className="space-y-3">
        <h1 className="font-sans text-3xl sm:text-[40px] font-bold tracking-tight text-[#183B3A] leading-[1.15]">
          {article.title}
        </h1>
        <p className="text-lg sm:text-xl text-[#343A38]/70 leading-snug">{article.summary}</p>
      </header>

      {/* Author Row (Image 2) */}
      <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
        <span
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#183B3A] text-sm font-bold text-[#F5F0E6]"
          aria-hidden="true"
        >
          R
        </span>
        <span className="font-medium text-[#183B3A]">{article.author_name}</span>
        <button
          type="button"
          onClick={() => setFollowing((f) => !f)}
          className={`rounded-full border px-3.5 py-0.5 text-xs font-medium cursor-pointer transition-colors ${
            following
              ? 'border-[#183B3A] bg-[#183B3A] text-white'
              : 'border-[#183B3A]/30 text-[#183B3A] hover:border-[#183B3A]'
          }`}
        >
          {following ? 'Following' : 'Follow'}
        </button>
        <span className="text-xs text-[#343A38]/65">4 min read · {formattedDate}</span>
      </div>

      {/* Action Bar (Image 2) */}
      <div className="flex items-center justify-between border-y border-[#183B3A]/10 py-3 text-xs text-[#343A38]/70">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setClaps((c) => c + 1)}
            aria-label="Applaud article"
            className="flex items-center gap-1.5 hover:text-[#183B3A] cursor-pointer tabular-nums"
          >
            <span aria-hidden="true">👏</span>
            <span>{claps}</span>
          </button>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true">💬</span>
            <span>6</span>
          </span>
        </div>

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
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
          aria-pressed={bookmarked}
          className={`p-1 rounded hover:bg-[#F5F0E6] cursor-pointer ${
            bookmarked ? 'text-[#183B3A]' : 'text-[#343A38]/60'
          }`}
        >
          <svg
            className="w-4 h-4"
            fill={bookmarked ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>
      </div>

      {/* Full-Width Hero Image + Caption (Images 2 & 3) */}
      {article.cover_image && (
        <figure className="space-y-2 pt-2">
          <img
            src={article.cover_image}
            alt={article.title}
            width={680}
            height={383}
            className="w-full aspect-[16/9] object-cover rounded-sm"
          />
          <figcaption className="text-center text-xs text-[#343A38]/60">
            Photo · Retrovital Awareness Hub ({article.category.name})
          </figcaption>
        </figure>
      )}

      {/* Long-Form Editorial Serif Body with Highlighted Opening (Image 3) */}
      <div className="space-y-6 pt-2 font-serif text-[18px] sm:text-[19px] leading-[1.8] text-[#343A38]">
        {paragraphs.map((para, idx) => (
          <p key={idx}>
            {idx === 0 ? (
              <mark className="bg-[#183B3A]/10 text-[#183B3A] px-1 py-0.5 rounded-xs">
                {para}
              </mark>
            ) : (
              para
            )}
          </p>
        ))}
      </div>

      {/* Bottom Navigation */}
      <div className="pt-6 border-t border-[#183B3A]/10 flex flex-wrap items-center justify-between gap-4 text-sm">
        <Link to="/awareness" className="font-semibold text-[#183B3A] hover:underline">
          ← Back to Awareness Hub
        </Link>
        <Link to="/store" className="font-semibold text-[#D77D61] hover:underline">
          Explore £1.99 E-Books →
        </Link>
      </div>
    </article>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { buildResponsiveSrcSet, optimizeImageUrl } from '../../../lib/lowData';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { useAuthStore } from '../../auth/authStore';
import { useSavedArticlesStore } from '../savedArticlesStore';

interface ArticleDetail {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  author_name: string;
  author_user_id?: number | null;
  cover_image: string;
  published_at: string;
  category: { name: string; slug: string };
}

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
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
  const canDelete = Boolean(
    user && token && (user.is_admin || (article.author_user_id && article.author_user_id === user.id)),
  );
  const paragraphs = article.body.split('\n\n').filter(Boolean);

  const handleDeleteArticle = async () => {
    if (!token || !article) return;
    setDeleting(true);
    try {
      await apiFetch<void>(`/articles/${article.id}`, { method: 'DELETE' }, token);
      navigate('/awareness');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete post.');
      setDeleting(false);
    }
  };
  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(article.published_at));

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <article className="max-w-[700px] mx-auto space-y-6 bg-white rounded-2xl p-6 sm:p-10 border border-[#153534]/10 shadow-xs">
      {/* Category & Editorial Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Link
          to={`/awareness?category=${article.category.slug}`}
          className="rounded-full border border-[#153534]/20 bg-[#E9EFEA] px-3 py-1 font-semibold text-[#153534] hover:bg-[#153534] hover:text-white transition-colors"
        >
          {article.category.name}
        </Link>
        <span className="rounded-full border border-[#153534]/15 px-3 py-1 text-[#4E5653]">
          Retrovital Awareness Hub
        </span>
      </div>

      {/* Headline & Subtitle */}
      <header className="space-y-3">
        <h1 className="font-serif text-3xl sm:text-[40px] text-[#153534] leading-[1.15]">
          {article.title}
        </h1>
        <p className="text-lg sm:text-xl text-[#4E5653] leading-snug">{article.summary}</p>
      </header>

      {/* Author Metadata */}
      <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
        <span
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#153534] text-sm font-bold text-[#FAF7F1]"
          aria-hidden="true"
        >
          R
        </span>
        <span className="font-semibold text-[#153534]">{article.author_name}</span>
        <span className="text-xs text-[#4E5653]">· {formattedDate}</span>
      </div>

      {/* Reading Comfort Bar + Share & Bookmark (no fake social claps/comments) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#153534]/10 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            aria-pressed={largeText}
            className={`rounded-full border px-3 py-1 font-medium cursor-pointer transition-colors ${
              largeText
                ? 'border-[#153534] bg-[#153534] text-white'
                : 'border-[#153534]/20 text-[#153534] hover:bg-[#F7F9F8]'
            }`}
          >
            Text size: {largeText ? 'Large' : 'Standard'}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleShareLink}
            aria-live="polite"
            className="rounded-full border border-[#153534]/20 px-3 py-1 font-medium text-[#153534] hover:bg-[#F7F9F8] cursor-pointer"
          >
            {copiedLink ? 'Link Copied ✓' : 'Share Link'}
          </button>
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
            aria-label={bookmarked ? 'Remove bookmark' : 'Save article'}
            aria-pressed={bookmarked}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-medium cursor-pointer ${
              bookmarked
                ? 'border-[#153534] bg-[#153534] text-white'
                : 'border-[#153534]/20 text-[#153534] hover:bg-[#F7F9F8]'
            }`}
          >
            <span>{bookmarked ? 'Saved' : 'Save'}</span>
          </button>
          {canDelete && (
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteArticle}
              className="rounded-full border border-[#B54E33]/40 px-3 py-1 font-medium text-[#B54E33] hover:bg-red-50 cursor-pointer disabled:opacity-50"
            >
              {deleting ? 'Deleting…' : 'Delete Post'}
            </button>
          )}
        </div>
      </div>

      {/* Hero Image */}
      {article.cover_image && (
        <figure className="space-y-2 pt-1">
          <img
            src={optimizeImageUrl(article.cover_image, 720)}
            srcSet={buildResponsiveSrcSet(article.cover_image, [400, 720])}
            sizes="(max-width: 720px) 100vw, 680px"
            alt={article.title}
            width={680}
            height={383}
            className="w-full aspect-[16/9] object-cover rounded-lg"
          />
          <figcaption className="text-center text-xs text-[#4E5653]">
            Retrovital Awareness Hub · {article.category.name}
          </figcaption>
        </figure>
      )}

      {/* Long-Form Editorial Body */}
      <div
        className={`space-y-6 pt-2 font-serif leading-[1.8] text-[#222927] ${
          largeText ? 'text-[20px] sm:text-[22px]' : 'text-[17px] sm:text-[18px]'
        }`}
      >
        {paragraphs.map((para, idx) => (
          <p key={idx}>
            {idx === 0 ? (
              <mark className="bg-[#E9EFEA] text-[#153534] px-1.5 py-0.5 rounded-xs">{para}</mark>
            ) : (
              para
            )}
          </p>
        ))}
      </div>

      {/* Related Free Resource & Crisis Support Card */}
      <aside className="rounded-xl border border-[#153534]/15 bg-[#F7F9F8] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
              Open Support &amp; Downloads
            </p>
            <p className="font-serif text-lg text-[#153534]">
              Explore free worksheets or 24/7 UK crisis helplines
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/resources"
              className="rounded-full bg-[#153534] px-4 py-2 text-xs font-semibold text-white hover:bg-[#153534]/90"
            >
              Free Resources
            </Link>
            <Link
              to="/resources#crisis"
              className="rounded-full bg-[#B54E33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9D4129]"
            >
              Crisis Support
            </Link>
          </div>
        </div>
      </aside>

      {/* Bottom Navigation */}
      <div className="pt-5 border-t border-[#153534]/10 flex flex-wrap items-center justify-between gap-4 text-sm">
        <Link to="/awareness" className="font-semibold text-[#153534] hover:underline">
          ← Back to Awareness Hub
        </Link>
        <Link to="/store" className="font-semibold text-[#B54E33] hover:underline">
          Explore £1.99 E-Books →
        </Link>
      </div>
    </article>
  );
}

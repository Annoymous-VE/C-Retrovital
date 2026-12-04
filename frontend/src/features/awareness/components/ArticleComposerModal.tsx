import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { useAuthStore } from '../../auth/authStore';

export interface ComposerCategory {
  id: number;
  name: string;
  slug: string;
}

export interface CreatedArticle {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  author_name: string;
  author_user_id?: number | null;
  cover_image: string;
  category_id: number;
  category: ComposerCategory;
  is_published: boolean;
  is_featured: boolean;
  moderation_status?: string;
  published_at: string;
}

interface ArticleComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: ComposerCategory[];
  onCreated: (article: CreatedArticle) => void;
}

/** Modal allowing signed-in community members to submit a blog story to the Awareness Hub. */
export function ArticleComposerModal({
  isOpen,
  onClose,
  categories,
  onCreated,
}: ArticleComposerModalProps) {
  const { user, token } = useAuthStore();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id ?? 1);
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === categoryId)) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await apiFetch<CreatedArticle>(
        '/articles',
        {
          method: 'POST',
          body: JSON.stringify({
            title: title.trim(),
            category_id: Number(categoryId),
            summary: summary.trim(),
            body: body.trim(),
            cover_image: coverImage.trim(),
          }),
        },
        token,
      );
      setTitle('');
      setSummary('');
      setBody('');
      setCoverImage('');
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish your post.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
              Community Voices
            </span>
            <h2 id="composer-modal-title" className="mt-1 font-serif text-2xl text-[#153534]">
              Share a story in the Awareness Hub
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close blog composer"
            className="rounded-full border border-[#153534]/20 px-3.5 py-1.5 text-sm font-medium text-[#222927] hover:bg-[#F7F9F8] cursor-pointer"
          >
            Close
          </button>
        </div>

        {!user || !token ? (
          <div className="mt-6 rounded-xl border border-[#153534]/15 bg-[#E9EFEA] p-5 text-sm text-[#153534]">
            <p className="font-medium">Sign in required to post a community story.</p>
            <p className="mt-1 text-[#4E5653]">
              Please log in or create a free supporter account so your story displays your name and
              can be managed from your browser session.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/login?redirect=/awareness"
                onClick={onClose}
                className="rounded-full bg-[#153534] px-5 py-2 text-sm font-semibold text-white hover:bg-[#153534]/90 transition-colors"
              >
                Log in / Register
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#153534]/25 bg-white px-5 py-2 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8] cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-xs text-[#4E5653]">
              Posting as <strong className="text-[#153534]">{user.full_name}</strong>
            </p>

            <div>
              <label htmlFor="blog-title" className="mb-1 block text-sm font-medium text-[#222927]">
                Headline *
              </label>
              <input
                id="blog-title"
                type="text"
                required
                minLength={4}
                maxLength={250}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. How peer study circles helped me through exam stress"
                className="w-full rounded-xl border border-[#153534]/20 bg-white px-3.5 py-2.5 text-sm text-[#222927] focus:border-[#153534] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="blog-category"
                  className="mb-1 block text-sm font-medium text-[#222927]"
                >
                  Category *
                </label>
                <select
                  id="blog-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#153534]/20 bg-white px-3.5 py-2.5 text-sm text-[#222927] focus:border-[#153534] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="blog-cover"
                  className="mb-1 block text-sm font-medium text-[#222927]"
                >
                  Cover image URL (optional)
                </label>
                <input
                  id="blog-cover"
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#153534]/20 bg-white px-3.5 py-2.5 text-sm text-[#222927] focus:border-[#153534] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="blog-summary"
                className="mb-1 block text-sm font-medium text-[#222927]"
              >
                Short summary *
              </label>
              <input
                id="blog-summary"
                type="text"
                required
                minLength={10}
                maxLength={500}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="One or two sentences summarising what readers will take away."
                className="w-full rounded-xl border border-[#153534]/20 bg-white px-3.5 py-2.5 text-sm text-[#222927] focus:border-[#153534] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="blog-body" className="mb-1 block text-sm font-medium text-[#222927]">
                Full story *
              </label>
              <textarea
                id="blog-body"
                required
                minLength={20}
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your experience, advice, or community update..."
                className="w-full rounded-xl border border-[#153534]/20 bg-white px-3.5 py-2.5 text-sm text-[#222927] leading-relaxed focus:border-[#153534] focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#B54E33]/30 bg-red-50 px-4 py-2.5 text-sm text-[#B54E33]"
              >
                {error}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#153534]/25 bg-white px-5 py-2 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-[#B54E33] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9D4129] disabled:opacity-60 cursor-pointer transition-colors"
              >
                {submitting ? 'Publishing…' : 'Publish Blog Post'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

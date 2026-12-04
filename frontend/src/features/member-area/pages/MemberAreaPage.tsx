import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, getApiBaseUrl } from '../../../lib/apiClient';
import { useAuthStore } from '../../auth/authStore';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { BookCover } from '../../../components/common/BookCover';
import { TiltedCard } from '../../../components/motion/TiltedCard';
import type { Ebook } from '../../catalog/pages/StorePage';

interface MemberResource {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
}

function formatReleaseBadge(releaseAt: string | null): string {
  if (!releaseAt) return 'Early Access';
  const diffDays = Math.ceil((new Date(releaseAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Early Access Active';
  return `Public release in ${diffDays} day${diffDays === 1 ? '' : 's'}`;
}

export function MemberAreaPage() {
  const { token } = useAuthStore();
  const [resources, setResources] = useState<MemberResource[]>([]);
  const [earlyEbooks, setEarlyEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    Promise.all([
      apiFetch<MemberResource[]>('/membership/resources', {}, token),
      apiFetch<Ebook[]>('/ebooks'),
    ])
      .then(([resData, ebooksData]) => {
        setResources(resData);
        setEarlyEbooks(ebooksData.filter((e) => e.is_early_access));
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) {
    return (
      <div className="max-w-md mx-auto rounded-2xl border border-[#153534]/12 bg-white p-8 text-center space-y-4">
        <h1 className="font-serif text-2xl text-[#153534]">Member Library</h1>
        <p className="text-sm text-[#4E5653]">Please log in to access your membership benefits.</p>
        <Link
          to="/login?redirect=/member-area"
          className="inline-block rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (loading) return <LoadingState message="Checking membership access…" />;
  if (error) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <h1 className="font-serif text-3xl text-[#153534]">Member Library</h1>
        <ErrorState message={error} />
        <Link
          to="/membership"
          className="inline-block rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white"
        >
          View £4.99/month Membership
        </Link>
      </div>
    );
  }

  const downloadWithAuth = async (url: string, filename: string) => {
    setDownloadError(null);
    try {
      const resp = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!resp.ok) {
        throw new Error('Download unavailable. Please confirm your membership is active.');
      }
      const disposition = resp.headers.get('content-disposition');
      const match = disposition?.match(/filename="?([^";\n]+)"?/i);
      const blob = await resp.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = match?.[1] || filename;
      link.click();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <span className="inline-block rounded-full bg-[#153534] px-3.5 py-1 text-xs font-semibold text-[#D6B979]">
          Active £4.99/mo Membership
        </span>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-[#153534]">Member Library</h1>
        <p className="mt-1 text-[#4E5653]">
          Proposed demo benefits: members-only bonus guides and early access to upcoming e-books.
        </p>
      </div>

      {downloadError && <ErrorState message={downloadError} />}

      <section className="space-y-4">
        <h2 className="font-serif text-2xl text-[#153534]">Members-Only Bonus Library</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {resources.map((res) => (
            <TiltedCard key={res.id} maxTiltDeg={4}>
              <div
                className="h-full rounded-2xl border border-[#153534]/12 bg-white p-6 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
                      {res.category}
                    </span>
                    <span className="text-[11px] font-medium text-[#4E5653]">Lightweight Guide</span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl text-[#153534]">{res.title}</h3>
                  <p className="mt-2 text-sm text-[#4E5653] leading-relaxed">{res.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadWithAuth(
                      `${getApiBaseUrl()}/membership/resources/${res.id}/download`,
                      `${res.slug}.txt`,
                    )
                  }
                  className="mt-5 rounded-full bg-[#153534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#153534]/90 cursor-pointer"
                >
                  Download Guide
                </button>
              </div>
            </TiltedCard>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl text-[#153534]">Early Access E-Books</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {earlyEbooks.map((ebook) => (
            <div
              key={ebook.id}
              className="rounded-2xl border border-[#8A6820]/30 bg-white p-6 grid gap-4 sm:grid-cols-2 items-center shadow-xs"
            >
              <div className="flex justify-center">
                <BookCover
                  title={ebook.title}
                  topic={ebook.topic}
                  coverImage={ebook.cover_image}
                  isEarlyAccess
                />
              </div>
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#D6B979]/35 px-3 py-0.5 text-xs font-semibold text-[#153534]">
                  {formatReleaseBadge(ebook.public_release_at)}
                </span>
                <h3 className="font-serif text-xl text-[#153534]">{ebook.title}</h3>
                <p className="text-sm text-[#4E5653]">{ebook.short_description}</p>
                <button
                  type="button"
                  onClick={() =>
                    downloadWithAuth(
                      `${getApiBaseUrl()}/ebooks/${ebook.id}/download`,
                      `${ebook.slug}.txt`,
                    )
                  }
                  className="rounded-full bg-[#B54E33] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9D4129] cursor-pointer"
                >
                  Download Early Access
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

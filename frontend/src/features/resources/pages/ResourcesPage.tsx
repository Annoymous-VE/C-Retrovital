import { useEffect, useState } from 'react';
import { apiFetch, getApiBaseUrl } from '../../../lib/apiClient';
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/StatusStates';

interface Resource {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
}

export function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Resource[]>('/resources')
      .then(setResources)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
          Open Access
        </p>
        <h1 className="font-serif text-4xl text-[#183B3A]">Free Resources</h1>
        <p className="text-[#343A38]/85">
          Free educational downloads — no account, email, or payment required.
        </p>
      </div>

      {loading ? (
        <LoadingState message="Loading free resources…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : resources.length === 0 ? (
        <EmptyState message="No free resources available." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-3">
          {resources.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-[#183B3A]/10 bg-white p-6 flex flex-col justify-between shadow-xs"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
                  {res.category}
                </span>
                <h2 className="mt-2 font-serif text-xl text-[#183B3A]">{res.title}</h2>
                <p className="mt-2 text-sm text-[#343A38]/85 leading-relaxed">{res.description}</p>
              </div>
              <a
                href={`${getApiBaseUrl()}/resources/${res.id}/download`}
                className="mt-5 inline-block text-center rounded-full bg-[#183B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#183B3A]/90 transition-colors"
              >
                Download Free
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Crisis-support section */}
      <section className="rounded-2xl border border-[#D6B979]/50 bg-[#D6B979]/15 p-6 sm:p-8 space-y-3">
        <h2 className="font-serif text-2xl text-[#183B3A]">
          Crisis &amp; Immediate Support (Demo Links — Pending Client Approval)
        </h2>
        <p className="text-sm text-[#343A38]/90">
          If you or someone you know needs immediate support, please contact an external UK support
          service:
        </p>
        <ul className="list-disc pl-5 text-sm space-y-1.5 text-[#183B3A]">
          <li>
            <a
              href="https://www.samaritans.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              Samaritans (UK)
            </a>{' '}
            — Free 24/7 confidential support (external link)
          </li>
          <li>
            <a
              href="https://www.nhs.uk/nhs-services/mental-health-services/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              NHS Mental Health Services
            </a>{' '}
            — Urgent and local NHS mental health help (external link)
          </li>
          <li>
            <a
              href="https://giveusashout.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              Shout 85258
            </a>{' '}
            — Free 24/7 text support in the UK (external link)
          </li>
        </ul>
      </section>
    </div>
  );
}

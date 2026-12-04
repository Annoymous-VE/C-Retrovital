import { useEffect, useMemo, useState } from 'react';
import { apiFetch, getApiBaseUrl } from '../../../lib/apiClient';
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/StatusStates';
import { NewsletterCaptureCard } from '../../../components/common/NewsletterCaptureCard';
import { SpotlightCard } from '../../../components/motion/SpotlightCard';

interface Resource {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
}

const CATEGORIES = ['All', 'Mental Health', 'Education', 'Community'];

export function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Resource[]>('/resources')
      .then(setResources)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredResources = useMemo(() => {
    if (selectedCategory === 'All') return resources;
    return resources.filter((r) => r.category === selectedCategory);
  }, [resources, selectedCategory]);

  return (
    <div className="space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B54E33]">
          Open Access · No Sign-Up Required
        </p>
        <h1 className="font-serif text-4xl text-[#153534]">Free Resources</h1>
        <p className="text-[#4E5653]">
          Lightweight educational downloads across mental health, education, and community — no
          account, email, or payment required.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter free resources by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              selectedCategory === cat
                ? 'bg-[#153534] text-white'
                : 'bg-white border border-[#153534]/15 text-[#222927] hover:border-[#153534]/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading free resources…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filteredResources.length === 0 ? (
        <EmptyState message="No free resources available in this category yet." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-3">
          {filteredResources.map((res) => (
            <SpotlightCard
              key={res.id}
              spotlightColor="rgba(21, 53, 52, 0.09)"
              className="rounded-2xl border border-[#153534]/12 glass-surface-light p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
                    {res.category}
                  </span>
                  <span className="text-[11px] font-medium text-[#4E5653]">
                    Lightweight · Free
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-xl text-[#153534]">{res.title}</h2>
                <p className="mt-2 text-sm text-[#4E5653] leading-relaxed">{res.description}</p>
              </div>
              <a
                href={`${getApiBaseUrl()}/resources/${res.id}/download`}
                className="mt-5 inline-block text-center rounded-full bg-[#153534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B54E33] transition-colors"
              >
                Download Free Guide
              </a>
            </SpotlightCard>
          ))}
        </div>
      )}

      {/* Standalone GDPR Email + UK Postcode Grant Capture */}
      <NewsletterCaptureCard />

      {/* Actionable UK Crisis & Immediate Support Cards */}
      <section
        id="crisis"
        aria-labelledby="crisis-heading"
        className="rounded-2xl border border-[#153534]/15 bg-[#E9EFEA] p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
            Immediate UK Support (Demo Links — Pending Client Sign-Off)
          </p>
          <h2 id="crisis-heading" className="font-serif text-2xl sm:text-3xl text-[#153534]">
            Crisis &amp; Urgent Mental Health Support
          </h2>
          <p className="text-sm text-[#222927] max-w-2xl">
            Retrovital does not provide clinical or emergency services. If you or someone you know
            needs immediate support, please contact one of these free UK services:
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white border border-[#153534]/12 p-5 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="font-serif text-lg text-[#153534]">Samaritans (UK)</h3>
              <p className="mt-1 text-xs text-[#4E5653]">
                Free 24/7 confidential listening support across the UK.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="tel:116123"
                className="rounded-full bg-[#B54E33] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#9D4129]"
              >
                Call 116 123
              </a>
              <a
                href="https://www.samaritans.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#153534]/20 px-3.5 py-1.5 text-xs font-semibold text-[#153534] hover:bg-[#F7F9F8]"
              >
                Website →
              </a>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#153534]/12 p-5 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="font-serif text-lg text-[#153534]">Shout 85258</h3>
              <p className="mt-1 text-xs text-[#4E5653]">
                Free, confidential 24/7 text messaging support in the UK.
              </p>
            </div>
            <a
              href="https://giveusashout.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block w-fit rounded-full bg-[#153534] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#153534]/90"
            >
              Text SHOUT to 85258 →
            </a>
          </div>

          <div className="rounded-xl bg-white border border-[#153534]/12 p-5 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="font-serif text-lg text-[#153534]">NHS Mental Health</h3>
              <p className="mt-1 text-xs text-[#4E5653]">
                Urgent NHS 111 guidance and local mental health services.
              </p>
            </div>
            <a
              href="https://www.nhs.uk/nhs-services/mental-health-services/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block w-fit rounded-full bg-[#153534] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#153534]/90"
            >
              Open NHS Services →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

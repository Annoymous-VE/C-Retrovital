import { FormEvent, useState } from 'react';
import { apiFetch } from '../../lib/apiClient';

interface ContactCaptureResponse {
  id: number;
  email: string;
  segment: string;
  postcode: string | null;
  marketing_consent: boolean;
  synced_to_provider: boolean;
  message: string;
}

const SEGMENTS = ['Supporter', 'Youth', 'Parent', 'Educator', 'Partner'];

/**
 * Standalone GDPR newsletter & CIC grant-postcode capture card
 * for visitors downloading free un-gated resources.
 */
export function NewsletterCaptureCard() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [segment, setSegment] = useState('Supporter');
  const [postcode, setPostcode] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ContactCaptureResponse | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const response = await apiFetch<ContactCaptureResponse>('/contacts', {
        method: 'POST',
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          segment,
          postcode: postcode.trim() || null,
          marketing_consent: marketingConsent,
          consent_version: 'gdpr-web-v1',
        }),
      });
      setResult(response);
      setFullName('');
      setEmail('');
      setPostcode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="newsletter-capture-heading"
      className="surface-card border-brand-200 bg-white/90 p-6 md:p-8"
    >
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent-700">
          Community Updates &amp; Grant Mapping
        </span>
        <h2 id="newsletter-capture-heading" className="mt-1 font-serif text-2xl text-brand-950">
          Get free youth wellbeing toolkits by email
        </h2>
        <p className="mt-2 text-sm text-neutral-700">
          Optional UK postcode helps Retrovital CIC demonstrate regional reach on UK grant
          applications while keeping every free guide un-gated.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold text-neutral-700">
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Taylor"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1 block text-xs font-semibold text-neutral-700"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.org.uk"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-segment"
            className="mb-1 block text-xs font-semibold text-neutral-700"
          >
            Who are you joining as?
          </label>
          <select
            id="contact-segment"
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
          >
            {SEGMENTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-postcode"
            className="mb-1 block text-xs font-semibold text-neutral-700"
          >
            UK Postcode (optional)
          </label>
          <input
            id="contact-postcode"
            type="text"
            maxLength={16}
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            placeholder="e.g. SW1A 1AA"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm uppercase focus:border-brand-700 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 flex items-start gap-2.5 pt-1">
          <input
            id="contact-gdpr"
            type="checkbox"
            checked={marketingConsent}
            onChange={(e) => setMarketingConsent(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-neutral-300 text-brand-800 focus:ring-brand-700"
          />
          <label htmlFor="contact-gdpr" className="text-xs leading-relaxed text-neutral-700">
            I give GDPR consent for Retrovital CIC to sync my details to the newsletter platform for
            new free guides and community impact updates. You can withdraw consent anytime.
          </label>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full justify-center text-sm disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {result && (
        <p role="status" className="mt-3 text-sm font-medium text-brand-800">
          {result.message}
        </p>
      )}
    </section>
  );
}

import { FormEvent, useState } from 'react';
import { apiFetch } from '../../lib/apiClient';
import { isValidUkPostcode } from '../../lib/cartTotals';

interface ContactCaptureResponse {
  id: number;
  email: string;
  segment: string;
  postcode: string | null;
  marketing_consent: boolean;
  synced_to_provider: boolean;
  message: string;
}

const SEGMENTS = [
  { value: 'supporter', label: 'Supporter' },
  { value: 'student', label: 'Student' },
  { value: 'educator', label: 'Educator' },
  { value: 'other', label: 'Other' },
];

/**
 * Standalone GDPR newsletter & CIC grant-postcode capture card
 * for visitors downloading free un-gated resources.
 */
export function NewsletterCaptureCard() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [segment, setSegment] = useState('supporter');
  const [postcode, setPostcode] = useState('');
  const [postcodeError, setPostcodeError] = useState<string | null>(null);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ContactCaptureResponse | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidUkPostcode(postcode)) {
      setPostcodeError('Please enter a valid UK postcode (e.g. SW1A 1AA) or leave blank.');
      return;
    }
    setPostcodeError(null);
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
      className="rounded-2xl border border-[#153534]/12 glass-surface-light p-6 md:p-8 shadow-xs"
    >
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
          Community Updates &amp; Grant Mapping
        </span>
        <h2 id="newsletter-capture-heading" className="mt-1 font-serif text-2xl text-[#153534]">
          Get free youth wellbeing toolkits by email
        </h2>
        <p className="mt-2 text-sm text-[#4E5653]">
          Optional UK postcode helps Retrovital CIC demonstrate regional reach on UK grant
          applications while keeping every free guide un-gated.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold text-[#153534]">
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
            className="w-full rounded-xl border border-[#153534]/20 bg-white px-3 py-2 text-sm text-[#222927] focus:border-[#153534] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1 block text-xs font-semibold text-[#153534]"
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
            className="w-full rounded-xl border border-[#153534]/20 bg-white px-3 py-2 text-sm text-[#222927] focus:border-[#153534] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-segment"
            className="mb-1 block text-xs font-semibold text-[#153534]"
          >
            Who are you joining as?
          </label>
          <select
            id="contact-segment"
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="w-full rounded-xl border border-[#153534]/20 bg-white px-3 py-2 text-sm text-[#222927] focus:border-[#153534] focus:outline-none"
          >
            {SEGMENTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-postcode"
            className="mb-1 block text-xs font-semibold text-[#153534]"
          >
            UK Postcode (optional)
          </label>
          <input
            id="contact-postcode"
            type="text"
            maxLength={16}
            aria-invalid={Boolean(postcodeError)}
            value={postcode}
            onChange={(e) => {
              setPostcode(e.target.value);
              if (postcodeError) setPostcodeError(null);
            }}
            placeholder="e.g. SW1A 1AA"
            className="w-full rounded-xl border border-[#153534]/20 bg-white px-3 py-2 text-sm text-[#222927] uppercase focus:border-[#153534] focus:outline-none"
          />
          {postcodeError && (
            <p className="mt-1 text-xs font-medium text-[#B54E33]" role="alert">
              {postcodeError}
            </p>
          )}
        </div>

        <div className="sm:col-span-2 lg:col-span-3 flex items-start gap-2.5 pt-1">
          <input
            id="contact-gdpr"
            type="checkbox"
            checked={marketingConsent}
            onChange={(e) => setMarketingConsent(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#153534]/30 accent-[#153534]"
          />
          <label htmlFor="contact-gdpr" className="text-xs leading-relaxed text-[#4E5653]">
            I give GDPR consent for Retrovital CIC to sync my details to the newsletter platform for
            new free guides and community impact updates. You can withdraw consent anytime.
          </label>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#B54E33] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9D4129] disabled:opacity-60 cursor-pointer transition-colors"
          >
            {submitting ? 'Saving…' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-[#B54E33]">
          {error}
        </p>
      )}
      {result && (
        <p role="status" className="mt-3 text-sm font-medium text-[#153534]">
          {result.message}
        </p>
      )}
    </section>
  );
}

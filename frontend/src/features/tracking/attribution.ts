/** Capture and persist UTM parameters and affiliate referral codes. */

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  affiliate_code?: string;
}

const STORAGE_KEY = 'retrovital_attribution';

export function captureAttributionFromUrl(search: string): void {
  const params = new URLSearchParams(search);
  const incoming: AttributionData = {};
  const keys: (keyof AttributionData)[] = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
  ];

  for (const key of keys) {
    const val = params.get(key);
    if (val) incoming[key] = val;
  }
  const ref = params.get('ref');
  if (ref) incoming.affiliate_code = ref;

  if (Object.keys(incoming).length > 0) {
    // Last-touch attribution stored in sessionStorage for the demo
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
  }
}

export function getStoredAttribution(): AttributionData | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AttributionData;
  } catch {
    return null;
  }
}

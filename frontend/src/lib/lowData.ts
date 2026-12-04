/** Rewrite Unsplash URLs to compressed WebP at the requested width. */
export function optimizeImageUrl(url: string, width: number): string {
  if (!url) return url;
  if (!url.includes('images.unsplash.com')) return url;
  const separator = url.includes('?') ? '&' : '?';
  const cleaned = url
    .replace(/([?&])w=\d+/g, '$1')
    .replace(/([?&])q=\d+/g, '$1')
    .replace(/([?&])fm=[a-z]+/g, '$1')
    .replace(/[?&]+$/, '');
  return `${cleaned}${cleaned.includes('?') ? '&' : separator}w=${width}&fm=webp&q=70`;
}

/** Build a responsive srcset string for Unsplash photography. */
export function buildResponsiveSrcSet(url: string, widths: number[] = [400, 720]): string | undefined {
  if (!url || !url.includes('images.unsplash.com')) return undefined;
  return widths.map((w) => `${optimizeImageUrl(url, w)} ${w}w`).join(', ');
}

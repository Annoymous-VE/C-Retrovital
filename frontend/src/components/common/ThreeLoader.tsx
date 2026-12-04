import { Suspense, lazy } from 'react';

const ThreeLoaderCanvas = lazy(() =>
  import('./ThreeLoaderCanvas').then((m) => ({ default: m.ThreeLoaderCanvas })),
);

interface ThreeLoaderProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP: Record<'sm' | 'md' | 'lg', number> = {
  sm: 72,
  md: 108,
  lg: 140,
};

function CssFallbackSpinner({ sizePx }: { sizePx: number }) {
  const ringPx = Math.max(36, Math.round(sizePx * 0.48));
  return (
    <div
      style={{ width: sizePx, height: sizePx }}
      className="flex items-center justify-center"
      aria-hidden="true"
    >
      <div className="relative flex items-center justify-center">
        <div
          style={{ width: ringPx, height: ringPx }}
          className="animate-spin rounded-full border-[3px] border-[#153534]/15 border-t-[#153534] border-r-[#B54E33]"
        />
        <span className="absolute h-2.5 w-2.5 rounded-full bg-[#D6B979]" />
      </div>
    </div>
  );
}

/**
 * Modern glassmorphic loading card powered by a lazy-loaded Three.js 3D animation.
 */
export function ThreeLoader({ message = 'Loading…', size = 'md' }: ThreeLoaderProps) {
  const sizePx = SIZE_MAP[size];

  return (
    <div className="py-10 flex justify-center" role="status" aria-live="polite">
      <div className="glass-surface-light rounded-3xl px-8 py-6 flex flex-col items-center gap-3 shadow-sm">
        <Suspense fallback={<CssFallbackSpinner sizePx={sizePx} />}>
          <ThreeLoaderCanvas sizePx={sizePx} />
        </Suspense>
        <span className="text-sm font-medium text-[#153534]">{message}</span>
      </div>
    </div>
  );
}

import { Suspense, lazy } from 'react';
import { BookCover } from './BookCover';

const Book3DCanvas = lazy(() =>
  import('./Book3DCanvas').then((m) => ({ default: m.Book3DCanvas })),
);

interface Book3DPreviewProps {
  title: string;
  topic: string;
  coverImage?: string;
  accentLabel?: string;
  isEarlyAccess?: boolean;
  heightClass?: string;
}

/**
 * Lazy-loaded Three.js 3D showcase with glassmorphic overlay badge.
 */
export function Book3DPreview({
  title,
  topic,
  coverImage,
  accentLabel = '£1.99 DIGITAL',
  isEarlyAccess = false,
  heightClass = 'h-72 sm:h-80',
}: Book3DPreviewProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl gradient-forest-rich border border-[#153534]/20 shadow-xl">
      <Suspense
        fallback={
          <div className={`${heightClass} flex items-center justify-center`}>
            <BookCover
              title={title}
              topic={topic}
              coverImage={coverImage}
              isEarlyAccess={isEarlyAccess}
            />
          </div>
        }
      >
        <Book3DCanvas
          title={title}
          topic={topic}
          accentLabel={accentLabel}
          heightClass={heightClass}
        />
      </Suspense>

      {/* Frosted glass overlay badge */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 glass-surface-dark rounded-2xl px-4 py-2.5 text-xs text-[#FAF7F1]">
        <div>
          <span className="font-semibold text-[#D6B979]">Interactive 3D Edition</span>
          <span className="block text-[11px] text-[#FAF7F1]/80">
            Drag to rotate · Powered by Three.js
          </span>
        </div>
        <span className="rounded-full bg-[#B54E33] px-3 py-1 text-[11px] font-semibold text-white">
          {accentLabel}
        </span>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { buildResponsiveSrcSet, optimizeImageUrl } from '../../lib/lowData';

/** Portrait book cover displaying compressed cover photography with typographic fallback. */

interface BookCoverProps {
  title: string;
  topic: string;
  coverImage?: string;
  isEarlyAccess?: boolean;
  size?: 'sm' | 'lg';
}

const TOPIC_PALETTE: Record<string, { bg: string; accent: string; text: string }> = {
  'Mental Health': {
    bg: 'bg-[#153534]',
    accent: 'bg-[#D6B979]',
    text: 'text-[#FAF7F1]',
  },
  Education: {
    bg: 'bg-[#B54E33]',
    accent: 'bg-[#FAF7F1]',
    text: 'text-white',
  },
  Community: {
    bg: 'bg-[#222927]',
    accent: 'bg-[#D6B979]',
    text: 'text-[#FAF7F1]',
  },
};

export function BookCover({
  title,
  topic,
  coverImage,
  isEarlyAccess = false,
  size = 'sm',
}: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = TOPIC_PALETTE[topic] || TOPIC_PALETTE['Mental Health'];
  const showImage = Boolean(coverImage) && !imgFailed;
  const targetWidth = size === 'lg' ? 560 : 320;

  return (
    <div
      className={`relative overflow-hidden rounded-[4px] aspect-[3/4] ${palette.bg} ${palette.text} ${
        size === 'lg' ? 'w-60 sm:w-72' : 'w-36 sm:w-40'
      } shadow-[0_14px_28px_-10px_rgba(21,53,52,0.35)] transition-transform duration-300 group-hover:-translate-y-1`}
    >
      {showImage && coverImage ? (
        <>
          <img
            src={optimizeImageUrl(coverImage, targetWidth)}
            srcSet={buildResponsiveSrcSet(coverImage, [240, 480])}
            sizes={size === 'lg' ? '(max-width: 640px) 240px, 288px' : '160px'}
            alt={`${title} book cover`}
            width={size === 'lg' ? 288 : 160}
            height={size === 'lg' ? 384 : 213}
            loading={size === 'lg' ? 'eager' : 'lazy'}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
          <div className="absolute inset-y-0 left-0 w-2 bg-black/25" />
          <div className="absolute inset-y-0 left-2 w-px bg-white/20" />
          <div className="absolute inset-x-0 bottom-0 p-3.5 pl-4 text-white">
            <span className="block text-[9px] font-semibold uppercase tracking-widest text-[#D6B979]">
              {topic}
            </span>
            <p className={`mt-1 font-serif leading-tight ${size === 'lg' ? 'text-xl' : 'text-xs sm:text-sm'}`}>
              {title}
            </p>
          </div>
        </>
      ) : (
        <div className="h-full w-full p-4 flex flex-col justify-between">
          <div className="absolute inset-y-0 left-0 w-2 bg-black/20" />
          <div className="pl-2 flex items-center justify-between gap-1">
            <span className="text-[9px] font-semibold uppercase tracking-widest opacity-90">
              {topic}
            </span>
            {isEarlyAccess && (
              <span className="h-2 w-2 rounded-full bg-[#D6B979]" title="Early Access" />
            )}
          </div>
          <div className="pl-2 space-y-2">
            <div className={`h-0.5 w-6 ${palette.accent}`} />
            <p className={`font-serif leading-tight ${size === 'lg' ? 'text-2xl' : 'text-sm sm:text-base'}`}>
              {title}
            </p>
          </div>
          <div className="pl-2 flex items-center justify-between text-[9px] opacity-80">
            <span translate="no">RETROVITAL</span>
            <span>DIGITAL</span>
          </div>
        </div>
      )}
    </div>
  );
}

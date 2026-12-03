import { useState } from 'react';

/** Portrait book cover displaying searched cover photography with editorial fallback. */

interface BookCoverProps {
  title: string;
  topic: string;
  coverImage?: string;
  isEarlyAccess?: boolean;
  size?: 'sm' | 'lg';
}

const TOPIC_PALETTE: Record<string, { bg: string; accent: string; text: string }> = {
  'Mental Health': {
    bg: 'bg-[#183B3A]',
    accent: 'bg-[#D6B979]',
    text: 'text-[#F5F0E6]',
  },
  Education: {
    bg: 'bg-[#D77D61]',
    accent: 'bg-[#F5F0E6]',
    text: 'text-white',
  },
  Community: {
    bg: 'bg-[#343A38]',
    accent: 'bg-[#D77D61]',
    text: 'text-[#F5F0E6]',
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

  return (
    <div
      className={`relative overflow-hidden rounded-[4px] aspect-[3/4] ${palette.bg} ${palette.text} ${
        size === 'lg' ? 'w-64 sm:w-72' : 'w-36 sm:w-40'
      } shadow-[0_14px_28px_-10px_rgba(24,59,58,0.38)] transition-transform duration-300 group-hover:-translate-y-1`}
    >
      {showImage ? (
        <>
          <img
            src={coverImage}
            alt={`${title} book cover`}
            width={size === 'lg' ? 288 : 160}
            height={size === 'lg' ? 384 : 213}
            loading={size === 'lg' ? 'eager' : 'lazy'}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
          {/* Spine crease */}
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
            <span className="text-[9px] font-semibold uppercase tracking-widest opacity-80">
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
          <div className="pl-2 flex items-center justify-between text-[9px] opacity-70">
            <span translate="no">RETROVITAL</span>
            <span>DIGITAL</span>
          </div>
        </div>
      )}
    </div>
  );
}

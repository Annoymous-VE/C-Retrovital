import { ReactNode } from 'react';

interface BlurTextProps {
  text: string;
  delayStepMs?: number;
  className?: string;
  children?: ReactNode;
}

/**
 * Reveals text word-by-word with a soft blur-to-sharp transition.
 * Automatically renders statically when prefers-reduced-motion is enabled.
 */
export function BlurText({
  text,
  delayStepMs = 55,
  className = '',
  children,
}: BlurTextProps) {
  const words = text.split(' ');

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="animate-blur-word mr-[0.26em]"
          style={{ animationDelay: `${idx * delayStepMs}ms` }}
        >
          {word}
        </span>
      ))}
      {children}
    </span>
  );
}

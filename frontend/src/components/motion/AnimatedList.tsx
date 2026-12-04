import { ReactNode } from 'react';

interface AnimatedListItemProps {
  children: ReactNode;
  index: number;
  className?: string;
}

/**
 * Staggers list items cleanly when filtered or mounted.
 */
export function AnimatedListItem({
  children,
  index,
  className = '',
}: AnimatedListItemProps) {
  const delayMs = Math.min(index * 45, 360);
  return (
    <div
      className={`animate-list-item ${className}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

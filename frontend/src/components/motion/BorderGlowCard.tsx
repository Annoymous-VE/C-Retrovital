import { MouseEvent, ReactNode, useRef, useState } from 'react';

interface BorderGlowCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

/**
 * Container with a refined cursor-following warm gold & terracotta border glow.
 */
export function BorderGlowCard({
  children,
  className = '',
  innerClassName = '',
}: BorderGlowCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative rounded-3xl p-[1.5px] transition-shadow duration-300 ${className}`}
      style={{
        background: hovered
          ? `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, rgba(214, 185, 121, 0.9), rgba(181, 78, 51, 0.55) 45%, rgba(21, 53, 52, 0.25) 85%)`
          : 'linear-gradient(135deg, rgba(214, 185, 121, 0.45), rgba(21, 53, 52, 0.25))',
      }}
    >
      <div className={`rounded-[calc(1.5rem-1.5px)] h-full ${innerClassName}`}>{children}</div>
    </div>
  );
}

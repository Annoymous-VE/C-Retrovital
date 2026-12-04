import { ReactNode, useEffect, useRef, useState } from 'react';

interface HorizontalDriftWallProps<T> {
  items: T[];
  renderItem: (item: T, index: number, isDuplicate: boolean) => ReactNode;
  keyExtractor: (item: T) => string | number;
  /** Base horizontal speed in pixels per second. */
  speed?: number;
  /** Relative speed difference across lanes (0 to 1). */
  variance?: number;
  /** Maximum 3D tilt angle in degrees on pointer hover. */
  parallaxStrength?: number;
  /** Z-axis lift in pixels when hovering a card tile. */
  liftPx?: number;
  /** Resting opacity for non-hovered cards (1 disables dimming). */
  restingOpacity?: number;
  /** Pause horizontal drift while pointer or keyboard focus is inside the wall. */
  pauseOnHover?: boolean;
  /** Number of horizontal lanes (defaults to 2 alternating left/right rows). */
  lanes?: number;
  /** Optional width/layout classes for each tile wrapper. */
  tileClassName?: string;
}

/**
 * Horizontal adaptation of React Bits DriftWall:
 * renders continuous counter-drifting horizontal rows inside a 3D perspective stage
 * with pointer-driven parallax tilt, soft edge fade, and Z-axis card lift on hover.
 */
export function HorizontalDriftWall<T>({
  items,
  renderItem,
  keyExtractor,
  speed = 36,
  variance = 0.35,
  parallaxStrength = 4.5,
  liftPx = 42,
  restingOpacity = 0.86,
  pauseOnHover = true,
  lanes = 2,
  tileClassName = 'w-[265px] sm:w-[285px]',
}: HorizontalDriftWallProps<T>) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const offsetsRef = useRef<number[]>([]);
  const isPausedRef = useRef(false);

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 3.5, ry: -2 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = () => setReducedMotion(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Split items evenly across the requested horizontal lanes
  const laneBuckets: T[][] = Array.from({ length: lanes }, () => []);
  items.forEach((item, idx) => {
    laneBuckets[idx % lanes].push(item);
  });
  const activeBuckets = laneBuckets.filter((bucket) => bucket.length > 0);

  useEffect(() => {
    if (reducedMotion || activeBuckets.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    // Initialize lane scroll offsets cleanly on mount/data change
    offsetsRef.current = activeBuckets.map((_, laneIdx) => {
      const track = trackRefs.current[laneIdx];
      const halfWidth = track ? track.scrollWidth / 2 : 600;
      return laneIdx % 2 === 0 ? -halfWidth : 0;
    });

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isPausedRef.current) {
        activeBuckets.forEach((_, laneIdx) => {
          const track = trackRefs.current[laneIdx];
          if (!track) return;

          const halfWidth = track.scrollWidth / 2;
          if (halfWidth <= 0) return;

          // Alternating directions: even lanes drift left-to-right, odd lanes drift right-to-left
          const direction = laneIdx % 2 === 0 ? 1 : -1;
          const laneSpeed = speed * (laneIdx === 0 ? 1 : 1 - variance * 0.45);
          let nextOffset = (offsetsRef.current[laneIdx] ?? 0) + direction * laneSpeed * dt;

          if (direction > 0 && nextOffset >= 0) {
            nextOffset -= halfWidth;
          } else if (direction < 0 && nextOffset <= -halfWidth) {
            nextOffset += halfWidth;
          }

          offsetsRef.current[laneIdx] = nextOffset;
          track.style.transform = `translate3d(${nextOffset}px, 0, 0)`;
        });
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [items, lanes, speed, variance, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: 2.5 - ny * parallaxStrength,
      ry: nx * parallaxStrength * 1.4,
    });
  };

  const handlePointerLeave = () => {
    isPausedRef.current = false;
    setHoveredKey(null);
    setTilt({ rx: 3.5, ry: -2 });
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        if (pauseOnHover) isPausedRef.current = true;
      }}
      onPointerLeave={handlePointerLeave}
      onFocusCapture={() => {
        if (pauseOnHover) isPausedRef.current = true;
      }}
      onBlurCapture={() => {
        isPausedRef.current = false;
      }}
      className="relative overflow-hidden py-4"
      style={{
        perspective: '1150px',
        maskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
      }}
    >
      <div
        className="space-y-6 transition-transform duration-300 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: reducedMotion
            ? 'none'
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(-12px)`,
        }}
      >
        {activeBuckets.map((bucket, laneIdx) => {
          // Ensure enough cards per half-track to span wide desktops cleanly before seamless repeat
          const baseRepeatCount = bucket.length <= 2 ? 3 : bucket.length <= 4 ? 2 : 1;
          const halfSequence = Array.from({ length: baseRepeatCount }, () => bucket).flat();
          const fullSequence = [...halfSequence, ...halfSequence];

          return (
            <div key={`lane-${laneIdx}`} className="overflow-visible">
              <div
                ref={(el) => {
                  trackRefs.current[laneIdx] = el;
                }}
                className="flex w-max items-stretch gap-5 pr-5 will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {fullSequence.map((item, copyIdx) => {
                  const isDuplicate = copyIdx >= bucket.length;
                  const tileKey = `${laneIdx}-${copyIdx}-${keyExtractor(item)}`;
                  const isHovered = hoveredKey === tileKey;

                  return (
                    <div
                      key={tileKey}
                      aria-hidden={isDuplicate ? true : undefined}
                      onMouseEnter={() => setHoveredKey(tileKey)}
                      onMouseLeave={() => setHoveredKey(null)}
                      className={`${tileClassName} shrink-0 transition-[transform,opacity,box-shadow] duration-300 ease-out`}
                      style={{
                        opacity: hoveredKey === null ? 1 : isHovered ? 1 : restingOpacity,
                        transform: isHovered
                          ? `translateZ(${liftPx}px) scale(1.03)`
                          : 'translateZ(0px) scale(1)',
                        zIndex: isHovered ? 20 : 1,
                      }}
                    >
                      {renderItem(item, copyIdx, isDuplicate)}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

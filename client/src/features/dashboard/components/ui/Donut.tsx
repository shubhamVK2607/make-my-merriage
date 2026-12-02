// A ring chart in plain SVG. Each part is a circle drawn with `stroke-dasharray`, drawn in when it first appears.
// The numbers in the legend next to it say the same thing in words, so the ring is hidden from screen readers.
import type { ReactNode } from 'react';
import { useGrown } from '../../hooks/useGrown';

export interface DonutPart {
  value: number;
  /** A Tailwind `stroke-*` class. */
  strokeClass: string;
}

const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function Donut({ parts, children }: { parts: DonutPart[]; children?: ReactNode }) {
  const { ref, grown } = useGrown<HTMLDivElement>();
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  let offset = 0;

  return (
    <div ref={ref} className="relative size-36 shrink-0">
      <svg viewBox="0 0 120 120" aria-hidden="true" className="size-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="12"
          className="stroke-stone-muted"
        />
        {total > 0 &&
          parts.map((part, index) => {
            const length = (part.value / total) * CIRCUMFERENCE;
            const start = offset;
            offset += length;
            return (
              <circle
                key={index}
                cx="60"
                cy="60"
                r={RADIUS}
                fill="none"
                strokeWidth="12"
                className={`${part.strokeClass} transition-[stroke-dasharray] duration-700 ease-out motion-reduce:transition-none`}
                strokeDasharray={`${grown ? length : 0} ${CIRCUMFERENCE}`}
                strokeDashoffset={-start}
              />
            );
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}

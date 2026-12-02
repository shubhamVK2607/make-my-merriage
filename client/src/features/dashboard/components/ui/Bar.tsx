// Bars made of plain CSS. They grow from the left when they first appear (not with "reduce motion").
// A bar is decoration: the numbers next to it say the same thing in words.
import { useGrown } from '../../hooks/useGrown';

const GROW = 'origin-left transition-transform duration-700 ease-out motion-reduce:transition-none';

/** One value, 0 to 100 percent. */
export function Bar({
  percent,
  fillClass = 'bg-teal',
  className = 'h-2',
}: {
  percent: number;
  fillClass?: string;
  className?: string;
}) {
  const { ref, grown } = useGrown<HTMLDivElement>();
  const width = Math.min(100, Math.max(0, percent));
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`w-full overflow-hidden rounded-full bg-stone-muted ${className}`}
    >
      <div
        className={`h-full rounded-full ${fillClass} ${GROW}`}
        style={{ width: `${width}%`, transform: `scaleX(${grown ? 1 : 0})` }}
      />
    </div>
  );
}

export interface Segment {
  value: number;
  fillClass: string;
}

/** Several parts side by side, each as wide as its share of the total. */
export function SegmentBar({
  segments,
  className = 'h-2.5',
}: {
  segments: Segment[];
  className?: string;
}) {
  const { ref, grown } = useGrown<HTMLDivElement>();
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`w-full overflow-hidden rounded-full bg-stone-muted ${className}`}
    >
      <div
        className={`flex h-full w-full ${GROW}`}
        style={{ transform: `scaleX(${grown ? 1 : 0})` }}
      >
        {total > 0 &&
          segments.map((segment, index) => (
            <div
              key={index}
              className={`h-full ${segment.fillClass}`}
              style={{ width: `${(segment.value / total) * 100}%` }}
            />
          ))}
      </div>
    </div>
  );
}

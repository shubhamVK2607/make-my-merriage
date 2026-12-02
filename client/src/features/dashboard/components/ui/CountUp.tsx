// A number that counts up. The animated number is hidden from screen readers, who get the final number in hidden text.
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useCountUp } from '../../hooks/useCountUp';

export function CountUp({
  value,
  format = (n) => String(n),
}: {
  value: number;
  format?: (n: number) => string;
}) {
  const reduced = useReducedMotion();
  const shown = useCountUp(value);

  if (reduced) return <span>{format(value)}</span>;
  return (
    <>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}

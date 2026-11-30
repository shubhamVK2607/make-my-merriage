// Fades its content in (and slides it up a little) the first time it scrolls into view.
// With reduced motion on, the content is simply shown.
import type { ReactNode } from 'react';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const visible = reduced || inView;

  return (
    <div
      ref={ref}
      className={`${className} ${reduced ? '' : 'transition duration-700 ease-out'} ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      {children}
    </div>
  );
}

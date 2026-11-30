// Keyboard support for a row of tabs: arrow keys, Home and End move focus and selection.
import { useRef, type KeyboardEvent } from 'react';

export function useTabKeys(count: number, select: (index: number) => void) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent, index: number) {
    const moves: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  }

  /** Pass as `ref` to each tab button. */
  const setTabRef = (index: number) => (el: HTMLButtonElement | null) => {
    tabRefs.current[index] = el;
  };

  return { onKeyDown, setTabRef };
}

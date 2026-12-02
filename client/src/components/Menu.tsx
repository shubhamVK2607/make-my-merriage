// A small drop-down menu of links (used by the dashboard's "+ Add" button).
// The button has aria-expanded. Escape, Tab and a click outside close it. The arrow keys, Home and End move between
// items. Choosing an item closes it and gives focus back to the button. No package needed.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';

export interface MenuItem {
  to: string;
  label: string;
  icon?: ReactNode;
}

interface MenuProps {
  /** What the button shows (text and icons). */
  trigger: ReactNode;
  items: MenuItem[];
  buttonClassName?: string;
}

export function Menu({ trigger, items, buttonClassName }: MenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const focusFirst = rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
    focusFirst?.focus();

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function onListKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    if (event.key === 'Tab') {
      // Close, and put focus on the button so Tab carries on from there (not from a removed item).
      buttonRef.current?.focus();
      setOpen(false);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const links = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'),
    );
    const index = links.indexOf(document.activeElement as HTMLElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? links.length - 1
          : (index + step + links.length) % links.length;
    links[next]?.focus();
  }

  return (
    <div ref={rootRef} className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((value) => !value)}
        className={buttonClassName}
      >
        {trigger}
      </button>
      {open && (
        <ul
          id={listId}
          role="menu"
          onKeyDown={onListKeyDown}
          className="absolute right-0 z-30 mt-2 w-48 rounded-xl border border-card-border bg-white py-1.5 shadow-lg"
        >
          {items.map((item) => (
            <li key={item.to + item.label} role="none">
              <Link
                to={item.to}
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-stone focus-visible:bg-stone focus-visible:outline-none"
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

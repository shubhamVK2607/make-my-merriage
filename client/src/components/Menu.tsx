// A small drop-down menu of links and actions (the dashboard's "+ Add" button, the "..." button on an event card).
// An item is either a link (`to`) or an action (`onSelect`, a button). The button has aria-expanded. Escape, Tab and a click outside close it. The arrow keys, Home and End move between
// items. Choosing an item closes it and gives focus back to the button. No package needed.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';

interface MenuItemBase {
  label: string;
  icon?: ReactNode;
  /** Red text, for an action that removes something. */
  tone?: 'danger';
}

export type MenuItem = MenuItemBase &
  ({ to: string; onSelect?: never } | { onSelect: () => void; to?: never });

interface MenuProps {
  /** What the button shows (text and icons). */
  trigger: ReactNode;
  items: MenuItem[];
  buttonClassName?: string;
  /** The button's name for screen readers, when `trigger` is only an icon. */
  buttonLabel?: string;
}

const itemClass =
  'flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none';
const toneClass = {
  normal: 'text-ink hover:bg-stone focus-visible:bg-stone',
  danger: 'text-error-dark hover:bg-error-soft focus-visible:bg-error-soft',
} as const;

export function Menu({ trigger, items, buttonClassName, buttonLabel }: MenuProps) {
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
        aria-label={buttonLabel}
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
          {items.map((item) => {
            const className = `${itemClass} ${toneClass[item.tone ?? 'normal']}`;
            function choose() {
              setOpen(false);
              buttonRef.current?.focus();
            }
            return (
              <li key={item.label} role="none">
                {item.to !== undefined ? (
                  <Link to={item.to} role="menuitem" onClick={choose} className={className}>
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      choose();
                      item.onSelect();
                    }}
                    className={`${className} cursor-pointer`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

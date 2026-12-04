// A panel on the right over a dark backdrop (architecture 13.3, plan events.md 2.3 and 2.7), built on the
// browser's own <dialog>: it keeps keyboard focus inside, and gives focus back to the button that opened it.
// It slides in from the right when `open` turns true, and slides out before it closes when `open` turns false;
// `onClosed` then tells the page it is gone. With "reduce motion" it appears and disappears at once.
// Escape, the backdrop and the close button call `onRequestClose`, except while `locked` (saving).
// The field marked `data-autofocus` gets focus when the panel opens.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '@/lib/useReducedMotion';

const SLIDE_MS = 200;

interface SidePanelProps {
  open: boolean;
  title: string;
  onRequestClose: () => void;
  /** Called once the panel has slid out and closed. */
  onClosed: () => void;
  /** While true (for example while saving), nothing closes the panel. */
  locked?: boolean;
  children: ReactNode;
  footer: ReactNode;
}

export function SidePanel({
  open,
  title,
  onRequestClose,
  onClosed,
  locked = false,
  children,
  footer,
}: SidePanelProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  /** True one frame after opening, so the slide starts from off-screen. */
  const [entered, setEntered] = useState(false);
  const slidIn = open && entered;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
      }
      const frame = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(frame);
    }
    const timer = setTimeout(() => dialog.close(), reduced ? 0 : SLIDE_MS);
    return () => clearTimeout(timer);
  }, [open, reduced]);

  function requestClose() {
    if (!locked) onRequestClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Escape: we close it ourselves, so it can slide out (and stay open while saving).
        event.preventDefault();
        requestClose();
      }}
      onClose={onClosed}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    >
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-200 motion-reduce:transition-none ${
          slidIn ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <section
        className={`absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-2xl transition-transform duration-200 ease-out motion-reduce:transition-none ${
          slidIn ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-card-border px-6 py-4">
          <h2 id={titleId} className="text-[22px] leading-7 font-semibold tracking-tight text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={requestClose}
            disabled={locked}
            aria-label={t('components.panel.close')}
            className="flex size-9 items-center justify-center rounded-lg text-ink-secondary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer enabled:hover:bg-stone enabled:hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
        <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-card-border px-6 py-4">
          {footer}
        </footer>
      </section>
    </dialog>
  );
}

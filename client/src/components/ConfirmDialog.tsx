// A small centred question before something is deleted (PRD GEN-4; Stitch "Event detail - Delete confirmation"),
// built on the browser's own <dialog> like SidePanel: focus stays inside, Escape closes it, and focus goes back
// to the button that opened it. Cancel gets focus first, so Enter never deletes by accident.
// It fades and grows slightly when `open` turns true, and fades out before it closes when `open` turns false;
// `onClosed` then tells the page. With "reduce motion" it appears and disappears at once.
// While `busy` (the delete is being sent) nothing closes it and the red button shows a spinner.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { Spinner } from './Spinner';

const FADE_MS = 150;

const buttonBase =
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer disabled:cursor-not-allowed';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  /** Shown on the red button while `busy`. */
  busyLabel: string;
  busy?: boolean;
  /** A red line above the buttons, for example when the delete failed. */
  error?: string | null;
  onConfirm: () => void;
  onRequestClose: () => void;
  /** Called once the dialog has faded out and closed. */
  onClosed?: () => void;
}

export function ConfirmDialog({
  open,
  title,
  children,
  cancelLabel,
  confirmLabel,
  busyLabel,
  busy = false,
  error,
  onConfirm,
  onRequestClose,
  onClosed,
}: ConfirmDialogProps) {
  const titleId = useId();
  const textId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  /** True one frame after opening, so the fade starts from nothing. */
  const [entered, setEntered] = useState(false);
  const shown = open && entered;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        cancelRef.current?.focus();
      }
      const frame = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(frame);
    }
    const timer = setTimeout(
      () => {
        setEntered(false);
        dialog.close();
      },
      reduced ? 0 : FADE_MS,
    );
    return () => clearTimeout(timer);
  }, [open, reduced]);

  function requestClose() {
    if (!busy) onRequestClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={(event) => {
        // Escape: we close it ourselves, so it can fade out (and stay open while deleting).
        event.preventDefault();
        requestClose();
      }}
      onClose={onClosed}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    >
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-150 motion-reduce:transition-none ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
        <section
          className={`pointer-events-auto w-full max-w-[440px] rounded-xl bg-white p-6 shadow-2xl transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none ${
            shown ? 'scale-100 opacity-100' : 'opacity-0 motion-safe:scale-95'
          }`}
        >
          <h2 id={titleId} className="text-xl leading-7 font-semibold text-ink break-words">
            {title}
          </h2>
          <div id={textId} className="mt-2 space-y-1 text-sm text-ink-secondary">
            {children}
          </div>
          {error && (
            <p role="alert" className="mt-4 text-[13px] font-medium text-error-dark">
              {error}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              ref={cancelRef}
              type="button"
              onClick={requestClose}
              disabled={busy}
              className={`${buttonBase} bg-stone-frame text-ink enabled:hover:bg-stone-muted disabled:opacity-50`}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              aria-busy={busy || undefined}
              className={`${buttonBase} bg-error-dark text-white enabled:hover:bg-error-dark/90 ${busy ? 'opacity-75' : ''}`}
            >
              {busy && <Spinner className="size-[18px]" />}
              <span>{busy ? busyLabel : confirmLabel}</span>
            </button>
          </div>
        </section>
      </div>
    </dialog>
  );
}

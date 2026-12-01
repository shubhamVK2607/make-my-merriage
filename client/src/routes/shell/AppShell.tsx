// The frame around every planning page: the sidebar on the left and the page on the right (<Outlet />).
// From 1024 px the sidebar is fixed. Below that there is a thin top bar with a menu button that opens the sidebar
// over the page; Escape, the backdrop, the close button and choosing a link close it (owner's answer 2).
import { Menu } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { Logo } from '@/features/landing/components/Logo';
import { Sidebar } from './Sidebar';

export const MAIN_CONTENT_ID = 'main-content';

export function AppShell() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Opened: move focus into the panel. Escape closes it and gives focus back to the menu button.
  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menuButtonRef.current?.focus();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function closeAndRestoreFocus() {
    setOpen(false);
    menuButtonRef.current?.focus();
  }

  return (
    <div className="min-h-dvh bg-stone">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="sr-only z-[60] rounded-lg bg-burgundy px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('shell.skipToContent')}
      </a>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-card-border bg-white px-4 desktop:hidden">
        <div className="flex items-center gap-2">
          <Logo className="size-8 text-xs" />
          <span className="text-sm font-semibold text-ink">{t('app.name')}</span>
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('shell.openMenu')}
          aria-expanded={open}
          aria-controls="app-sidebar"
          className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink hover:bg-stone focus-visible:outline-2 focus-visible:outline-burgundy"
        >
          <Menu aria-hidden="true" className="size-6" strokeWidth={1.75} />
        </button>
      </header>

      {open && (
        <div
          aria-hidden="true"
          onClick={closeAndRestoreFocus}
          className="fixed inset-0 z-40 bg-ink/40 desktop:hidden"
        />
      )}

      <Sidebar
        open={open}
        onNavigate={() => setOpen(false)}
        onClose={closeAndRestoreFocus}
        closeRef={closeButtonRef}
      />

      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="outline-none desktop:pl-64">
        <div className="mx-auto max-w-[1120px] p-5 tablet:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

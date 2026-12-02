// The left menu of the planning app: logo, the 11 pages, Settings and the user row.
// From 1024 px it is always visible. Below that it slides in over the page when `open` is true (owner's answer 2).
import { X } from 'lucide-react';
import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { Logo } from '@/features/landing/components/Logo';
import { isDevWeddingOn } from '@/lib/devWedding';
import { mainNavItems, settingsNavItem, type NavItem } from './navItems';
import { UserRow } from './UserRow';

const linkBase =
  'flex min-h-10 items-center gap-2.5 px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-burgundy';
const linkIdle = 'rounded-lg font-medium text-ink-secondary hover:bg-stone hover:text-ink';
// The active item has a 3 px burgundy bar on the left (Stitch dashboard screen).
const linkActive =
  'rounded-l-none rounded-r-lg border-l-[3px] border-burgundy bg-stone-frame pl-[9px] font-medium text-burgundy';

function SidebarLink({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const { t } = useTranslation();
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
      <span>{t(item.labelKey)}</span>
    </NavLink>
  );
}

interface SidebarProps {
  open: boolean;
  /** A link was chosen (closes the panel on small screens). */
  onNavigate: () => void;
  /** The close button, or Escape, or the backdrop. */
  onClose: () => void;
  closeRef: Ref<HTMLButtonElement>;
}

export function Sidebar({ open, onNavigate, onClose, closeRef }: SidebarProps) {
  const { t } = useTranslation();

  return (
    <aside
      id="app-sidebar"
      aria-label={t('shell.sidebarLabel')}
      className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-card-border bg-white transition-transform motion-reduce:transition-none desktop:visible desktop:translate-x-0 ${
        open ? 'translate-x-0' : 'invisible -translate-x-full'
      }`}
    >
      <div className="flex min-h-0 flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-card-border px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Logo className="size-9 text-sm" />
            <span className="truncate text-sm font-semibold text-ink">{t('app.name')}</span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('shell.closeMenu')}
            className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-ink-secondary hover:bg-stone focus-visible:outline-2 focus-visible:outline-burgundy desktop:hidden"
          >
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </button>
        </div>
        <nav aria-label={t('shell.navLabel')} className="space-y-0.5 overflow-y-auto p-2">
          {mainNavItems.map((item) => (
            <SidebarLink key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-1 border-t border-card-border p-2">
        <SidebarLink item={settingsNavItem} onNavigate={onNavigate} />
        {isDevWeddingOn() && (
          <span className="mx-1 w-fit rounded-md bg-stone-muted px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            {t('shell.devData')}
          </span>
        )}
        <UserRow />
      </div>
    </aside>
  );
}

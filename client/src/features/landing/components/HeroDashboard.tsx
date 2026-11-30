// A picture of the planning dashboard inside a browser window, drawn with HTML (not an image).
// Screen readers hear one short description instead of every label in it.
import {
  CalendarDays,
  Camera,
  Clock,
  IdCard,
  LayoutDashboard,
  Lock,
  Mail,
  Palette,
  SquareCheck,
  Store,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RepliesCard, TasksCard } from './DashboardCards';
import { Logo } from './Logo';

const menu = [
  { key: 'dashboard', Icon: LayoutDashboard },
  { key: 'events', Icon: CalendarDays },
  { key: 'guests', Icon: Users },
  { key: 'invitations', Icon: Mail },
  { key: 'card', Icon: Palette },
  { key: 'tasks', Icon: SquareCheck },
  { key: 'expenses', Icon: Wallet },
  { key: 'vendors', Icon: Store },
  { key: 'live', Icon: Video },
  { key: 'photos', Icon: Camera },
  { key: 'organizers', Icon: IdCard },
] as const;

// Width of each event's "confirmed" bar, in percent.
const events = [
  { key: 'tilak', percent: 93 },
  { key: 'haldi', percent: 80 },
  { key: 'mehndi', percent: 86 },
  { key: 'baraat', percent: 91 },
] as const;

export function HeroDashboard() {
  const { t } = useTranslation();

  return (
    <div
      role="img"
      aria-label={t('landing.hero.pictureLabel')}
      className="w-full overflow-hidden rounded-2xl border border-white/20 bg-white text-left shadow-2xl"
    >
      {/* Browser tab bar */}
      <div className="flex h-10 items-center gap-2 border-b border-card-border bg-stone-frame px-4">
        <span className="size-3 rounded-full bg-[#E57373]/80" />
        <span className="size-3 rounded-full bg-[#FFD54F]/80" />
        <span className="size-3 rounded-full bg-[#81C784]/80" />
        <span className="ml-4 flex min-w-0 items-center gap-1.5 rounded border border-card-border bg-white px-3 py-1 text-[11px] font-medium text-ink-secondary shadow-2xs">
          <Lock className="size-3 shrink-0 text-teal" />
          <span className="truncate">{t('landing.dashboard.url')}</span>
        </span>
      </div>

      <div className="flex min-h-[520px] w-full bg-stone">
        <Sidebar />
        <div className="flex flex-1 flex-col gap-4 overflow-hidden p-5 tablet:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-card-border pb-3">
            <div>
              <p className="text-xs font-medium text-ink-secondary">
                {t('landing.dashboard.greeting')}
              </p>
              <p className="font-display text-2xl font-bold tracking-tight text-burgundy tablet:text-3xl">
                {t('landing.dashboard.couple')}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-2 rounded-lg border border-card-border bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-xs">
              <Clock className="size-4 text-burgundy" />
              {t('landing.dashboard.countdown')}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
            {events.map(({ key, percent }) => (
              <div
                key={key}
                className="flex h-24 flex-col justify-between rounded-xl border border-card-border bg-white p-3 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-2">
                  <span className="text-xs font-semibold text-ink">
                    {t(`landing.dashboard.events.${key}.name`)}
                  </span>
                  <span className="text-[10px] text-ink-secondary">
                    {t(`landing.dashboard.events.${key}.time`)}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-frame">
                    <div className="h-full bg-teal" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="text-[10px] font-medium text-ink-secondary">
                    {t(`landing.dashboard.events.${key}.confirmed`)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3.5 desktop:grid-cols-2">
            <RepliesCard />
            <TasksCard />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Left menu of the pretend app. The design shows it from 768 px wide. */
function Sidebar() {
  const { t } = useTranslation();

  return (
    <div className="hidden w-56 shrink-0 flex-col justify-between border-r border-card-border bg-white p-3.5 min-[48rem]:flex">
      <div className="flex flex-col gap-1">
        <div className="mb-3 flex items-center gap-2 px-2 py-2">
          <Logo className="size-6 text-[10px]" />
          <span className="text-xs font-semibold tracking-tight text-ink">{t('app.name')}</span>
        </div>
        <div className="flex flex-col gap-0.5 text-xs font-medium">
          {menu.map(({ key, Icon }, index) => (
            <div
              key={key}
              className={
                index === 0
                  ? 'flex items-center gap-2.5 rounded border-l-[3px] border-burgundy bg-stone-frame px-2.5 py-1.5 font-semibold text-burgundy'
                  : 'flex items-center gap-2.5 px-2.5 py-1.5 text-ink-secondary'
              }
            >
              <Icon className="size-4" />
              <span>{t(`landing.dashboard.menu.${key}`)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2.5 border-t border-card-border px-2 py-2 pt-3">
        <span className="flex size-7 items-center justify-center rounded-full bg-card-border text-xs font-bold text-ink">
          {t('landing.dashboard.userInitials')}
        </span>
        <div className="flex flex-col leading-tight">
          <span className="text-xs font-semibold text-ink">{t('landing.dashboard.userName')}</span>
          <span className="text-[10px] text-ink-secondary">{t('landing.dashboard.userRole')}</span>
        </div>
      </div>
    </div>
  );
}

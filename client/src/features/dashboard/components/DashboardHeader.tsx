// The top of the dashboard: greeting, couple names, date and city, the days-to-go box, the Next chip and the + Add menu.
import type { Dashboard, DashboardEvent } from '@mmm/shared';
import { CalendarDays, ChevronDown, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Menu, type MenuItem } from '@/components/Menu';
import { daysFromToday, firstWord, formatLongDate } from '@/lib/format';
import { whenText } from '../whenText';
import { CountUp } from './ui/CountUp';

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';

function DaysToGo({ wedding }: { wedding: Dashboard['wedding'] }) {
  const { t } = useTranslation();
  const box =
    'flex w-fit shrink-0 items-center gap-3 rounded-[14px] border border-card-border bg-white px-5 py-3 text-left shadow-sm';

  if (wedding.phase === 'today' || wedding.phase === 'after') {
    const today = wedding.phase === 'today';
    return (
      <div className={box}>
        <div>
          <p className="font-display text-xl font-semibold text-burgundy">
            {t(today ? 'dashboard.header.weddingDay' : 'dashboard.header.completed')}
          </p>
          <p className="text-xs text-ink-secondary">
            {t(today ? 'dashboard.header.weddingDaySub' : 'dashboard.header.completedSub')}
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className={box}>
      <p className="font-sans text-[40px] font-bold leading-none text-ink">
        <CountUp value={wedding.daysLeft} />
      </p>
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-ink-secondary">
          {t('dashboard.header.daysToGo', { count: wedding.daysLeft })}
        </p>
        <p className="text-sm text-ink-secondary">{t('dashboard.header.untilMain')}</p>
      </div>
    </div>
  );
}

function NextChip({ event }: { event: DashboardEvent }) {
  const { t } = useTranslation();
  const days = daysFromToday(event.date);
  const text =
    days <= 0
      ? t('dashboard.header.nextToday', { name: event.name })
      : t('dashboard.header.next', { name: event.name, when: whenText(t, days) });
  return (
    <Link
      to="/app/events"
      className={`inline-flex h-10 min-w-0 items-center gap-2 rounded-full border border-card-border bg-white px-4 text-[13px] font-medium text-ink transition-colors hover:bg-stone ${focus}`}
    >
      <CalendarDays
        aria-hidden="true"
        className="size-4 shrink-0 text-burgundy"
        strokeWidth={1.75}
      />
      <span className="truncate whitespace-nowrap">{text}</span>
    </Link>
  );
}

function AddMenu() {
  const { t } = useTranslation();
  const items: MenuItem[] = [
    { to: '/app/events', label: t('dashboard.add.event') },
    { to: '/app/guests', label: t('dashboard.add.family') },
    { to: '/app/tasks', label: t('dashboard.add.task') },
    { to: '/app/expenses', label: t('dashboard.add.expense') },
  ];
  return (
    <Menu
      items={items}
      buttonClassName={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] bg-burgundy px-4 text-sm font-semibold text-white transition-colors hover:bg-burgundy-dark ${focus}`}
      trigger={
        <>
          <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
          <span>{t('dashboard.add.button')}</span>
          <ChevronDown aria-hidden="true" className="size-4" strokeWidth={2} />
        </>
      }
    />
  );
}

export function DashboardHeader({
  wedding,
  nextEvent,
  firstName,
}: {
  wedding: Dashboard['wedding'];
  nextEvent: DashboardEvent | undefined;
  firstName: string;
}) {
  const { t } = useTranslation();
  return (
    <header className="flex items-end gap-6">
      <div className="min-w-72 flex-1 basis-0">
        <p className="text-sm font-medium text-ink-secondary">
          {t('dashboard.header.greeting', { name: firstName })}
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-ink desktop:text-5xl">
          {t('dashboard.header.couple', {
            bride: firstWord(wedding.brideName),
            groom: firstWord(wedding.groomName),
          })}
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          {t('dashboard.header.dateCity', {
            date: formatLongDate(wedding.date),
            city: wedding.city,
          })}
        </p>
      </div>
      <div className="flex min-w-0 shrink items-center gap-3">
        <DaysToGo wedding={wedding} />
        {wedding.phase !== 'after' && nextEvent && <NextChip event={nextEvent} />}
        <AddMenu />
      </div>
    </header>
  );
}

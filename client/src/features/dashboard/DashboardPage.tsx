// The Dashboard at /app (Stitch screen "Make My Marriage - Wedding Dashboard"). It reads one hook, `useDashboard()`,
// and shows the skeleton while loading, an error card with "Try again", or the widgets in a 1280 px column
// (the shell provides the column). No widget fetches data: each gets its slice of the answer as props.
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { useMe } from '@/features/auth/hooks/useMe';
import { capitaliseWords } from '@/lib/format';
import { DashboardHeader } from './components/DashboardHeader';
import { DashboardSkeleton } from './components/DashboardSkeleton';
import { InvitationsCard } from './components/InvitationsCard';
import { RepliesCard } from './components/RepliesCard';
import { SetupChecklist } from './components/SetupChecklist';
import { LiveTile, PhotosTile, VendorsTile } from './components/StatTiles';
import { TasksCard } from './components/TasksCard';
import { BudgetCard } from './components/BudgetCard';
import { UpcomingEvents } from './components/UpcomingEvents';
import { useDashboard } from './hooks/useDashboard';

/** "Riya Sharma" gives "Riya". */
function firstWord(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function DashboardPage() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const dashboard = useDashboard();

  if (dashboard.isPending) return <DashboardSkeleton />;

  if (dashboard.isError) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[14px] border border-card-border bg-white p-6 shadow-sm">
        <Alert tone="error">{t('dashboard.state.error')}</Alert>
        <button
          type="button"
          onClick={() => void dashboard.refetch()}
          className="inline-flex h-10 cursor-pointer items-center rounded-[10px] bg-burgundy px-4 text-sm font-semibold text-white transition-colors hover:bg-burgundy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
        >
          {t('dashboard.state.retry')}
        </button>
      </div>
    );
  }

  const data = dashboard.data;
  const firstName = capitaliseWords(firstWord(me?.user.name ?? ''));

  return (
    <div className="space-y-6">
      <DashboardHeader
        wedding={data.wedding}
        nextEvent={data.events.upcoming[0]}
        firstName={firstName}
      />
      <SetupChecklist checklist={data.checklist} notSent={data.invitations.notSent} />
      <UpcomingEvents events={data.events} phase={data.wedding.phase} />
      <div className="grid gap-4 desktop:grid-cols-12">
        <div className="desktop:col-span-5">
          <RepliesCard guests={data.guests} />
        </div>
        <div className="desktop:col-span-7">
          <TasksCard tasks={data.tasks} />
        </div>
      </div>
      <div className="grid gap-4 desktop:grid-cols-2">
        <BudgetCard expenses={data.expenses} />
        <InvitationsCard invitations={data.invitations} families={data.guests.families} />
      </div>
      <div className="grid gap-4 tablet:grid-cols-3">
        <VendorsTile vendors={data.vendors} />
        <PhotosTile photos={data.photos} />
        <LiveTile live={data.live} />
      </div>
    </div>
  );
}

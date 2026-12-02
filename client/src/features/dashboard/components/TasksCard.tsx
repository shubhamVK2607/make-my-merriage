// Tasks: counts, the next five tasks and a link to all of them. Rows show a status circle, not a tick box,
// because there is no tasks API yet (owner's answer 7). The card opens the Tasks page.
import type { Dashboard, DashboardTask } from '@mmm/shared';
import { Circle, CircleCheck, CircleDot } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { daysFromToday } from '@/lib/format';
import { whenText } from '../whenText';
import { CardLink } from './ui/CardLink';
import { CardHeading, DashCard } from './ui/DashCard';

const statusIcon = { todo: Circle, inProgress: CircleDot, done: CircleCheck } as const;

function TaskRow({ task }: { task: DashboardTask }) {
  const { t } = useTranslation();
  const Icon = statusIcon[task.status];
  const due = task.dueDate ? daysFromToday(task.dueDate) : undefined;

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
      <Icon
        aria-hidden="true"
        className={`size-5 shrink-0 ${task.status === 'done' ? 'text-teal' : 'text-ink-secondary'}`}
        strokeWidth={1.75}
      />
      <span className="min-w-0 flex-1 basis-48">
        <span className="block truncate text-sm font-medium text-ink">
          <span className="sr-only">{t(`dashboard.tasks.status.${task.status}`)}: </span>
          {task.title}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
          {task.owner && (
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <span
                aria-hidden="true"
                className="flex size-5 items-center justify-center rounded-full bg-stone-frame text-[10px] font-semibold text-ink"
              >
                {Array.from(task.owner.name)[0]?.toLocaleUpperCase()}
              </span>
              {task.owner.name}
            </span>
          )}
          {task.overdue && task.daysOverdue !== undefined ? (
            <span className="font-semibold text-error-dark">
              {t('dashboard.tasks.late', { count: task.daysOverdue })}
            </span>
          ) : (
            due !== undefined &&
            task.status !== 'done' && <span className="text-ink-secondary">{whenText(t, due)}</span>
          )}
        </span>
      </span>
      {task.eventName && (
        <span className="rounded-md bg-stone-frame px-2 py-0.5 text-xs font-medium text-ink-secondary">
          {task.eventName}
        </span>
      )}
    </li>
  );
}

export function TasksCard({ tasks }: { tasks: Dashboard['tasks'] }) {
  const { t } = useTranslation();
  const empty = tasks.pending === 0 && tasks.next.length === 0;
  const chip = 'rounded-full px-3 py-1 text-xs font-semibold';

  return (
    <DashCard interactive className="h-full">
      <CardHeading to="/app/tasks">{t('dashboard.tasks.title')}</CardHeading>

      {empty ? (
        <>
          <p className="mt-3 text-sm text-ink-secondary">{t('dashboard.tasks.empty')}</p>
          <CardLink to="/app/tasks" variant="solid" className="mt-3">
            {t('dashboard.tasks.emptyLink')}
          </CardLink>
        </>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className={`${chip} bg-stone-frame text-ink`}>
              {t('dashboard.tasks.todo')} {tasks.todo}
            </span>
            <span className={`${chip} bg-stone-frame text-ink`}>
              {t('dashboard.tasks.inProgress')} {tasks.inProgress}
            </span>
            {tasks.overdue > 0 && (
              <span className={`${chip} bg-error-soft text-error-dark`}>
                {t('dashboard.tasks.overdue')} {tasks.overdue}
              </span>
            )}
          </div>
          <ul className="mt-2 divide-y divide-card-border">
            {tasks.next.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </ul>
          <div className="mt-2">
            <CardLink to="/app/tasks">{t('dashboard.tasks.viewAll')} →</CardLink>
          </div>
        </>
      )}
    </DashCard>
  );
}

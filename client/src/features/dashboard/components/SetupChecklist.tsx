// "Almost ready" card: how many of the six setup steps are done, a bar, and one pill for each step.
// Not shown when all six are done (PRD 7.4).
import type { Dashboard } from '@mmm/shared';
import { Check, Circle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Bar } from './ui/Bar';
import { CardLink } from './ui/CardLink';
import { CardHeading, DashCard } from './ui/DashCard';

type Step = keyof Dashboard['checklist'];

// Same order as the Stitch design.
const steps: { key: Step; to: string }[] = [
  { key: 'eventsAdded', to: '/app/events' },
  { key: 'guestsAdded', to: '/app/guests' },
  { key: 'themePicked', to: '/app/settings' },
  { key: 'websitePublished', to: '/app/settings' },
  { key: 'budgetSet', to: '/app/expenses' },
  { key: 'invitationsSent', to: '/app/invitations' },
];

export function SetupChecklist({
  checklist,
  notSent,
}: {
  checklist: Dashboard['checklist'];
  notSent: number;
}) {
  const { t } = useTranslation();
  const done = steps.filter((step) => checklist[step.key]).length;
  if (done === steps.length) return null;
  const next = steps.find((step) => !checklist[step.key]);

  return (
    <DashCard>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64">
          <CardHeading>
            {t(done >= 4 ? 'dashboard.setup.titleAlmost' : 'dashboard.setup.titleStart')}
          </CardHeading>
          <p className="mt-1 text-sm text-ink-secondary">
            {t('dashboard.setup.progress', { done, total: steps.length })}
          </p>
          <div className="mt-3 max-w-md">
            <Bar percent={(done / steps.length) * 100} fillClass="bg-teal" />
          </div>
        </div>
        {next && (
          <CardLink to={next.to} variant="solid">
            {next.key === 'invitationsSent' && notSent > 0
              ? t('dashboard.setup.sendTo', { count: notSent })
              : t(`dashboard.setup.items.${next.key}`)}
          </CardLink>
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {steps.map(({ key, to }) => {
          const isDone = checklist[key];
          return (
            <li key={key}>
              <Link
                to={to}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                  isDone
                    ? 'border-teal-soft bg-teal-light text-teal'
                    : 'border-card-border bg-white text-ink hover:bg-stone'
                }`}
              >
                {isDone ? (
                  <Check aria-hidden="true" className="size-4" strokeWidth={2.25} />
                ) : (
                  <Circle aria-hidden="true" className="size-4 text-silver" strokeWidth={1.75} />
                )}
                {t(`dashboard.setup.items.${key}`)}
                {isDone && <span className="sr-only">({t('dashboard.setup.doneNote')})</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </DashCard>
  );
}

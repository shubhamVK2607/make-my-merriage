// The four instant answers shown in the "With Make My Marriage" card. Static sample data.
import { CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { QuestionKey } from './questions';

const base = 'landing.compare.after';
const row = 'rounded-lg border border-card-border bg-stone';
const tealBadge = 'rounded-full bg-teal-light px-2.5 py-0.5 text-xs font-semibold text-teal';
const greyBadge =
  'rounded-full bg-stone-muted px-2.5 py-0.5 text-xs font-semibold text-ink-secondary';

export function AnswerView({ question }: { question: QuestionKey }) {
  const views: Record<QuestionKey, ReactNode> = {
    haldi: <HaldiAnswer />,
    replies: <RepliesAnswer />,
    budget: <BudgetAnswer />,
    tasks: <TasksAnswer />,
  };
  return views[question];
}

/** Title on the left, a badge on the right. */
function Header({ title, badge }: { title: string; badge: ReactNode }) {
  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <p className="text-base font-semibold text-ink">{title}</p>
      {badge}
    </div>
  );
}

// Haldi guest list: family, size and reply.
const families = [
  { key: 'sharma', yes: true },
  { key: 'jha', yes: true },
  { key: 'mehta', yes: false },
  { key: 'singh', yes: false },
  { key: 'verma', yes: true },
] as const;

function HaldiAnswer() {
  const { t } = useTranslation();
  const k = `${base}.haldi`;
  return (
    <div>
      <Header
        title={t(`${k}.title`)}
        badge={<span className={tealBadge}>{t(`${k}.badge`)}</span>}
      />
      <ul className="flex flex-col gap-1.5">
        {families.map(({ key, yes }) => (
          <li key={key} className={`${row} flex h-12 items-center justify-between gap-2 px-4`}>
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-card-border text-[10px] font-bold text-ink">
                {t(`${k}.families.${key}.initials`)}
              </span>
              <span className="truncate text-xs font-semibold text-ink">
                {t(`${k}.families.${key}.name`)}
              </span>
              <span className="shrink-0 text-[11px] text-ink-secondary">
                {t(`${k}.families.${key}.people`)}
              </span>
            </span>
            <span
              className={`shrink-0 rounded px-2.5 py-0.5 text-[11px] ${
                yes
                  ? 'bg-teal-light font-semibold text-teal'
                  : 'bg-stone-muted font-medium text-ink-secondary'
              }`}
            >
              {t(yes ? `${k}.yes` : `${k}.pending`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RepliesAnswer() {
  const { t } = useTranslation();
  const k = `${base}.replies`;
  return (
    <div className="flex flex-col gap-2">
      <Header
        title={t(`${k}.title`)}
        badge={<span className={greyBadge}>{t(`${k}.badge`)}</span>}
      />
      <div className={`${row} flex items-center gap-5 rounded-xl p-3`}>
        <div className="relative flex size-20 shrink-0 items-center justify-center">
          <svg aria-hidden="true" className="size-20 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              strokeWidth="4.5"
              className="stroke-stone-muted"
            />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              strokeWidth="4.5"
              strokeDasharray="43, 100"
              strokeLinecap="round"
              className="stroke-teal"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
            <span className="text-xs font-bold text-ink">{t(`${k}.ringValue`)}</span>
            <span className="text-[8px] text-ink-secondary">{t(`${k}.ringLabel`)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold text-ink">{t(`${k}.readyTitle`)}</p>
          <p className="text-[11px] text-ink-secondary">{t(`${k}.readyText`)}</p>
          {/* Only a picture of the button; it does nothing on this page. */}
          <span className="mt-1 self-start rounded-lg border border-burgundy px-3 py-1.5 text-xs font-semibold text-burgundy">
            {t(`${k}.remind`)}
          </span>
        </div>
      </div>
      <p className="pt-1 text-[11px] text-ink-secondary">{t(`${k}.footnote`)}</p>
    </div>
  );
}

// Each category's share of the money spent so far, in percent (2,80,000 / 85,000 / 55,000 of 4,20,000).
const categories = [
  { key: 'venue', percent: 67 },
  { key: 'photo', percent: 20 },
  { key: 'decor', percent: 13 },
] as const;

function BudgetAnswer() {
  const { t } = useTranslation();
  const k = `${base}.budget`;
  return (
    <div className="flex flex-col gap-3">
      <div>
        <Header
          title={t(`${k}.title`)}
          badge={<span className={tealBadge}>{t(`${k}.badge`)}</span>}
        />
        <p className="text-xl font-bold text-ink">
          {t(`${k}.spent`)}{' '}
          <span className="text-xs font-normal text-ink-secondary">{t(`${k}.total`)}</span>
        </p>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-muted">
          <div className="h-full w-[28%] rounded-full bg-teal" />
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {categories.map(({ key, percent }) => (
          <li key={key} className={`${row} p-2 text-xs`}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-ink">{t(`${k}.categories.${key}.name`)}</span>
              <span className="font-semibold text-ink">{t(`${k}.categories.${key}.amount`)}</span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-card-border">
              <div className="h-full rounded-full bg-teal" style={{ width: `${percent}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// One task done, one overdue (red), one coming up.
const tasks = [
  { key: 'pandit', state: 'done' },
  { key: 'decor', state: 'overdue' },
  { key: 'bus', state: 'pending' },
] as const;

const taskStyles = {
  done: {
    title: 'font-medium text-ink-secondary line-through',
    note: 'text-teal',
    status: 'font-semibold text-teal',
  },
  overdue: {
    title: 'font-semibold text-ink',
    note: 'font-medium text-error',
    status: 'font-semibold text-error',
  },
  pending: {
    title: 'font-medium text-ink',
    note: 'text-ink-secondary',
    status: 'font-medium text-ink-secondary',
  },
} as const;

function TasksAnswer() {
  const { t } = useTranslation();
  const k = `${base}.tasks`;
  return (
    <div>
      <Header
        title={t(`${k}.title`)}
        badge={<span className={greyBadge}>{t(`${k}.badge`)}</span>}
      />
      <ul className="flex flex-col gap-2">
        {tasks.map(({ key, state }) => {
          const style = taskStyles[state];
          return (
            <li key={key} className={`${row} flex items-center gap-2.5 p-2`}>
              {state === 'done' ? (
                <CircleCheck aria-hidden="true" className="size-4.5 shrink-0 text-teal" />
              ) : (
                <span
                  aria-hidden="true"
                  className={`size-4 shrink-0 rounded border-2 ${state === 'overdue' ? 'border-error' : 'border-ink-secondary/40'}`}
                />
              )}
              <div className="min-w-0 flex-1">
                <p className={`text-xs ${style.title}`}>{t(`${k}.items.${key}.title`)}</p>
                <p className={`text-[10px] ${style.note}`}>{t(`${k}.items.${key}.note`)}</p>
              </div>
              <span className={`shrink-0 text-[10px] ${style.status}`}>
                {t(`${k}.items.${key}.status`)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

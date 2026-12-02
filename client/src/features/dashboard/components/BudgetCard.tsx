// Budget: total, spent and left in full rupees (owner's answer 6), a bar of how much is used, and the top categories.
// Over budget shows red and says so in words (PRD EXP-3).
import type { Dashboard } from '@mmm/shared';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatRupees } from '@/lib/format';
import { Bar } from './ui/Bar';
import { CardLink } from './ui/CardLink';
import { CountUp } from './ui/CountUp';
import { CardHeading, DashCard } from './ui/DashCard';

export function BudgetCard({ expenses }: { expenses: Dashboard['expenses'] }) {
  const { t } = useTranslation();
  const { budgetTotal, spent, topCategories } = expenses;
  const hasBudget = budgetTotal !== undefined && budgetTotal > 0;
  const over = hasBudget && spent > budgetTotal;
  const left = hasBudget ? Math.max(0, budgetTotal - spent) : undefined;
  const percent = hasBudget ? Math.round((spent / budgetTotal) * 100) : 0;
  const biggest = Math.max(1, ...topCategories.map((row) => row.amount));

  return (
    <DashCard interactive className="h-full">
      <div className="flex items-start justify-between gap-3">
        <CardHeading to="/app/expenses">{t('dashboard.budget.title')}</CardHeading>
        <CardLink to="/app/expenses" variant="outline" className="h-9 shrink-0">
          {t('dashboard.budget.addExpense')}
        </CardLink>
      </div>

      {!hasBudget && (
        <p className="mt-3 text-sm text-ink-secondary">{t('dashboard.budget.setTotal')}</p>
      )}

      <dl className="mt-4 grid grid-cols-3 gap-3">
        <div>
          <dt className="text-xs text-ink-secondary">{t('dashboard.budget.total')}</dt>
          <dd className="mt-1 text-lg font-semibold text-ink">
            {hasBudget ? <CountUp value={budgetTotal} format={formatRupees} /> : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-secondary">{t('dashboard.budget.spent')}</dt>
          <dd className={`mt-1 text-lg font-semibold ${over ? 'text-error-dark' : 'text-ink'}`}>
            <CountUp value={spent} format={formatRupees} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-secondary">{t('dashboard.budget.left')}</dt>
          <dd className={`mt-1 text-lg font-semibold ${over ? 'text-error-dark' : 'text-teal'}`}>
            {left === undefined ? '—' : <CountUp value={left} format={formatRupees} />}
          </dd>
        </div>
      </dl>

      {hasBudget && (
        <div className="mt-4">
          <Bar percent={percent} fillClass={over ? 'bg-error' : 'bg-burgundy'} className="h-2.5" />
          <p
            className={`mt-1.5 flex items-center gap-1.5 text-xs font-semibold ${over ? 'text-error-dark' : 'text-ink-secondary'}`}
          >
            {over && <TriangleAlert aria-hidden="true" className="size-3.5" strokeWidth={2} />}
            {over
              ? t('dashboard.budget.over', { amount: formatRupees(spent - budgetTotal) })
              : t('dashboard.budget.used', { percent })}
          </p>
        </div>
      )}

      {topCategories.length > 0 && (
        <div className="mt-5">
          <h3 className="text-[13px] font-semibold text-ink">
            {t('dashboard.budget.topCategories')}
          </h3>
          <ul className="mt-2 space-y-2.5">
            {topCategories.map((row) => (
              <li key={row.category}>
                <p className="mb-1 flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-ink-secondary">
                    {t(`dashboard.budget.categories.${row.category}`)}
                  </span>
                  <span className="font-semibold text-ink">{formatRupees(row.amount)}</span>
                </p>
                <Bar percent={(row.amount / biggest) * 100} fillClass="bg-teal" className="h-1.5" />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4">
        <CardLink to="/app/expenses">{t('dashboard.budget.viewExpenses')} →</CardLink>
      </div>
    </DashCard>
  );
}

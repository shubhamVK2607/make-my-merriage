// Replies: a ring of how many families have replied, the legend, people confirmed, each side, the last reply
// and a button to remind the families who have not replied. The button only opens the Guests page for now.
import type { Dashboard } from '@mmm/shared';
import { useTranslation } from 'react-i18next';
import { timeAgoParts } from '@/lib/format';
import { Bar } from './ui/Bar';
import { CardLink } from './ui/CardLink';
import { CountUp } from './ui/CountUp';
import { CardHeading, DashCard } from './ui/DashCard';
import { Donut } from './ui/Donut';

function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toLocaleUpperCase();
}

export function RepliesCard({ guests }: { guests: Dashboard['guests'] }) {
  const { t } = useTranslation();

  if (guests.families === 0) {
    return (
      <DashCard interactive className="h-full">
        <CardHeading to="/app/guests">{t('dashboard.replies.title')}</CardHeading>
        <p className="mt-3 text-sm text-ink-secondary">{t('dashboard.replies.empty')}</p>
        <CardLink to="/app/guests" variant="solid" className="mt-3">
          {t('dashboard.replies.emptyLink')}
        </CardLink>
      </DashCard>
    );
  }

  const stillToReply = guests.someReplied + guests.noReply;
  const legend = [
    { key: 'allReplied', count: guests.allReplied, dot: 'bg-teal' },
    { key: 'someReplied', count: guests.someReplied, dot: 'bg-teal-soft' },
    { key: 'noReply', count: guests.noReply, dot: 'bg-stone-muted border border-silver' },
    ...(guests.noEvents > 0 ? [{ key: 'noEvents', count: guests.noEvents, dot: 'bg-silver' }] : []),
  ];
  const sides = [
    { key: 'brideSide', side: guests.bySide.bride },
    { key: 'groomSide', side: guests.bySide.groom },
  ] as const;
  const last = guests.lastReply;
  const ago = last ? timeAgoParts(last.at) : undefined;

  return (
    <DashCard interactive className="h-full">
      <CardHeading to="/app/guests">{t('dashboard.replies.title')}</CardHeading>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <Donut
          parts={[
            { value: guests.allReplied, strokeClass: 'stroke-teal' },
            { value: guests.someReplied, strokeClass: 'stroke-teal-soft' },
            { value: guests.noReply + guests.noEvents, strokeClass: 'stroke-stone-muted' },
          ]}
        >
          <span className="font-display text-3xl font-semibold leading-none text-ink">
            <CountUp value={guests.allReplied} />
          </span>
          <span className="mt-1 text-xs text-ink-secondary">
            {t('dashboard.replies.ofTotal', { total: guests.families })}
          </span>
        </Donut>
        <ul className="flex-1 space-y-2 text-sm">
          {legend.map((row) => (
            <li key={row.key} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-ink-secondary">
                <span aria-hidden="true" className={`size-3 rounded-full ${row.dot}`} />
                {t(`dashboard.replies.legend.${row.key}`)}
              </span>
              <span className="font-semibold text-ink">{row.count}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-5 flex items-center justify-between gap-3 text-sm">
        <span className="text-ink-secondary">{t('dashboard.replies.peopleConfirmed')}</span>
        <span className="font-semibold text-ink">
          {t('dashboard.replies.peopleOf', {
            confirmed: guests.peopleConfirmed,
            total: guests.people,
          })}
        </span>
      </p>

      <div className="mt-4 space-y-3">
        {sides.map(({ key, side }) => (
          <div key={key}>
            <p className="mb-1.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-ink-secondary">{t(`dashboard.replies.${key}`)}</span>
              <span className="font-semibold text-ink">
                {t('dashboard.replies.sideOf', {
                  replied: side.familiesReplied,
                  total: side.families,
                })}
              </span>
            </p>
            <Bar
              percent={side.families === 0 ? 0 : (side.familiesReplied / side.families) * 100}
              fillClass={key === 'brideSide' ? 'bg-burgundy' : 'bg-teal'}
            />
          </div>
        ))}
      </div>

      {last && ago && (
        <p className="mt-5 flex items-center gap-2.5 rounded-[10px] bg-stone-frame px-3 py-2.5 text-[13px] text-ink">
          <span
            aria-hidden="true"
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-ink"
          >
            {initialsOf(last.familyName)}
          </span>
          <span>
            {t('dashboard.replies.lastReply', {
              family: last.familyName,
              answer: t(`dashboard.replies.answer.${last.answer}`),
              event: last.eventName,
            })}{' '}
            <span className="text-ink-secondary">
              · {t(`dashboard.ago.${ago.unit}`, { count: ago.count })}
            </span>
          </span>
        </p>
      )}

      {stillToReply > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-secondary">
            {t('dashboard.replies.stillNeed', { count: stillToReply })}
          </p>
          <CardLink to="/app/guests" variant="outline">
            {t('dashboard.replies.remind', { count: stillToReply })}
          </CardLink>
        </div>
      )}
    </DashCard>
  );
}

// Invitations: how many families were sent, not sent, failed or have no email, how many opened their link,
// and the next automatic reminder. Every button only opens the Invitations page for now (owner's answer 4).
import type { Dashboard } from '@mmm/shared';
import { useTranslation } from 'react-i18next';
import { formatDateTimeShort } from '@/lib/format';
import { Bar, SegmentBar } from './ui/Bar';
import { CardLink } from './ui/CardLink';
import { CardHeading, DashCard } from './ui/DashCard';

export function InvitationsCard({
  invitations,
  families,
}: {
  invitations: Dashboard['invitations'];
  families: number;
}) {
  const { t } = useTranslation();

  if (families === 0) {
    return (
      <DashCard interactive className="h-full">
        <CardHeading to="/app/invitations">{t('dashboard.invitations.title')}</CardHeading>
        <p className="mt-3 text-sm text-ink-secondary">{t('dashboard.invitations.empty')}</p>
        <CardLink to="/app/guests" variant="solid" className="mt-3">
          {t('dashboard.invitations.emptyLink')}
        </CardLink>
      </DashCard>
    );
  }

  const { sent, notSent, failed, noEmail, opened, nextReminder } = invitations;
  const parts = [
    { key: 'sent', count: sent, fillClass: 'bg-teal' },
    { key: 'notSent', count: notSent, fillClass: 'bg-silver' },
    { key: 'failed', count: failed, fillClass: 'bg-error' },
    { key: 'noEmail', count: noEmail, fillClass: 'bg-ink-secondary' },
  ];
  const openedPercent = sent === 0 ? 0 : Math.round((opened / sent) * 100);

  return (
    <DashCard interactive className="h-full">
      <CardHeading to="/app/invitations">{t('dashboard.invitations.title')}</CardHeading>

      <div className="mt-4">
        <SegmentBar segments={parts.map((p) => ({ value: p.count, fillClass: p.fillClass }))} />
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
          {parts.map((part) => (
            <li key={part.key} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-ink-secondary">
                <span aria-hidden="true" className={`size-2.5 rounded-full ${part.fillClass}`} />
                {t(`dashboard.invitations.${part.key}`)}
              </span>
              <span className="font-semibold text-ink">{part.count}</span>
            </li>
          ))}
        </ul>
      </div>

      {sent > 0 && (
        <div className="mt-4 rounded-[10px] bg-stone-frame p-3.5">
          <p className="text-sm font-semibold text-ink">
            {t('dashboard.invitations.opened', { count: opened })}
          </p>
          <div className="mt-2">
            <Bar percent={openedPercent} fillClass="bg-teal" className="h-1.5" />
          </div>
          <p className="mt-1.5 text-xs text-ink-secondary">
            {t('dashboard.invitations.openedPercent', { percent: openedPercent })}
          </p>
        </div>
      )}

      {nextReminder && (
        <p className="mt-4 text-[13px] text-ink-secondary">
          {t('dashboard.invitations.nextReminder', {
            when: formatDateTimeShort(nextReminder.at),
            count: nextReminder.families,
          })}
        </p>
      )}

      {noEmail > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] text-ink-secondary">
          <span>{t('dashboard.invitations.noEmailNote', { count: noEmail })} ·</span>
          <CardLink to="/app/invitations">{t('dashboard.invitations.copyWhatsapp')}</CardLink>
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {notSent > 0 && (
          <CardLink to="/app/invitations" variant="solid">
            {t('dashboard.invitations.sendTo', { count: notSent })}
          </CardLink>
        )}
        <CardLink to="/app/invitations" variant="outline">
          {t('dashboard.invitations.viewHistory')}
        </CardLink>
      </div>
    </DashCard>
  );
}

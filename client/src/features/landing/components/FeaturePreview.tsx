// The small white "app screen" shown next to each feature tab. One layout per tab.
import { QrCode } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { tealPill } from '../classes';

export type FeatureKey = 'events' | 'guests' | 'invitations' | 'tasks' | 'photos';

const panel = 'flex flex-col gap-4 rounded-xl border border-card-border bg-white p-6 shadow-sm';
const row =
  'flex items-center justify-between gap-3 rounded-lg border border-card-border bg-stone p-3.5';

export function FeaturePreview({ feature }: { feature: FeatureKey }) {
  const previews: Record<FeatureKey, ReactNode> = {
    events: <EventsPreview />,
    guests: <GuestsPreview />,
    invitations: <InvitationsPreview />,
    tasks: <TasksPreview />,
    photos: <PhotosPreview />,
  };
  return previews[feature];
}

/** Name and details on the left, something short on the right. */
function Row({ name, details, end }: { name: string; details: string; end: ReactNode }) {
  return (
    <div className={row}>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-ink">{name}</p>
        <p className="text-[11px] text-ink-secondary">{details}</p>
      </div>
      {end}
    </div>
  );
}

function EventsPreview() {
  const { t } = useTranslation();
  const k = 'landing.features.events.preview';
  return (
    <div className={panel}>
      <div className="flex items-center justify-between gap-3 border-b border-card-border pb-3">
        <div>
          <p className="text-sm font-semibold text-ink">{t(`${k}.title`)}</p>
          <p className="text-xs text-ink-secondary">{t(`${k}.summary`)}</p>
        </div>
        <span className={`${tealPill} shrink-0 px-3 py-1 text-xs`}>{t(`${k}.badge`)}</span>
      </div>
      <div className="flex flex-col gap-2.5">
        {(['haldi', 'mehndi', 'pheras'] as const).map((key) => (
          <Row
            key={key}
            name={t(`${k}.rows.${key}.name`)}
            details={t(`${k}.rows.${key}.details`)}
            end={
              <span className="shrink-0 text-xs font-semibold text-teal">
                {t(`${k}.rows.${key}.count`)}
              </span>
            }
          />
        ))}
      </div>
    </div>
  );
}

function GuestsPreview() {
  const { t } = useTranslation();
  const k = 'landing.features.guests.preview';
  return (
    <div className={`${panel} gap-3`}>
      <div className="flex items-center justify-between gap-3 border-b border-card-border pb-3">
        <p className="text-sm font-semibold text-ink">{t(`${k}.title`)}</p>
        <span className={`${tealPill} px-2.5 text-xs`}>{t(`${k}.badge`)}</span>
      </div>
      <Row
        name={t(`${k}.rows.sharma.name`)}
        details={t(`${k}.rows.sharma.details`)}
        end={
          <span className="shrink-0 rounded bg-teal-light px-2.5 py-1 text-[11px] font-semibold text-teal">
            {t(`${k}.rows.sharma.status`)}
          </span>
        }
      />
      <Row
        name={t(`${k}.rows.verma.name`)}
        details={t(`${k}.rows.verma.details`)}
        end={
          <span className="shrink-0 rounded border border-card-border bg-white px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
            {t(`${k}.rows.verma.status`)}
          </span>
        }
      />
    </div>
  );
}

function InvitationsPreview() {
  const { t } = useTranslation();
  const k = 'landing.features.invitations.preview';
  return (
    <div className={panel}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{t(`${k}.title`)}</p>
        <span className={`${tealPill} px-2.5 text-xs`}>{t(`${k}.badge`)}</span>
      </div>
      <div className={row}>
        <span className="truncate font-mono text-xs text-ink-secondary">{t(`${k}.link`)}</span>
        {/* Only a picture of the button; it does nothing on this page. */}
        <span className="shrink-0 rounded-lg bg-burgundy px-3 py-1.5 text-xs font-semibold text-white">
          {t(`${k}.copy`)}
        </span>
      </div>
    </div>
  );
}

function TasksPreview() {
  const { t } = useTranslation();
  const k = 'landing.features.tasks.preview';
  return (
    <div className={panel}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{t(`${k}.title`)}</p>
        <span className="text-xs font-semibold text-teal">{t(`${k}.badge`)}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-card-border">
        <div className="h-full w-2/3 rounded-full bg-teal" />
      </div>
      <div className={`${row} p-3`}>
        <span className="text-xs font-semibold text-ink">{t(`${k}.task`)}</span>
        <span className="shrink-0 text-xs font-semibold text-burgundy">{t(`${k}.due`)}</span>
      </div>
    </div>
  );
}

function PhotosPreview() {
  const { t } = useTranslation();
  const k = 'landing.features.photos.preview';
  return (
    <div className={`${panel} flex-row items-center justify-between gap-6`}>
      <div>
        <p className="text-sm font-semibold text-ink">{t(`${k}.title`)}</p>
        <p className="mt-1 text-xs text-ink-secondary">{t(`${k}.text`)}</p>
      </div>
      <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-card-border bg-stone">
        <QrCode aria-hidden="true" className="size-8 text-burgundy" />
      </div>
    </div>
  );
}

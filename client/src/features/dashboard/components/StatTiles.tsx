// The three small tiles at the bottom: Vendors, Photos and Live stream. Each opens its page.
import type { Dashboard } from '@mmm/shared';
import { Handshake, Images, Video, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatRupees } from '@/lib/format';
import { CardLink } from './ui/CardLink';
import { CardHeading, DashCard } from './ui/DashCard';

function Tile({
  icon: Icon,
  title,
  to,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  to: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <DashCard interactive className="flex h-full flex-col">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-[10px] bg-stone-frame text-burgundy"
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
        <CardHeading to={to}>{title}</CardHeading>
      </div>
      <div className="mt-3 flex-1 space-y-1">{children}</div>
      <div className="mt-3">{action}</div>
    </DashCard>
  );
}

export function VendorsTile({ vendors }: { vendors: Dashboard['vendors'] }) {
  const { t } = useTranslation();
  const empty = vendors.total === 0;
  return (
    <Tile
      icon={Handshake}
      title={t('dashboard.vendors.title')}
      to="/app/vendors"
      action={
        <CardLink to="/app/vendors">
          {t(empty ? 'dashboard.vendors.emptyLink' : 'dashboard.vendors.viewAll')} →
        </CardLink>
      }
    >
      {empty ? (
        <p className="text-sm text-ink-secondary">{t('dashboard.vendors.empty')}</p>
      ) : (
        <>
          <p className="text-lg font-semibold text-ink">
            {t('dashboard.vendors.bookedOf', { booked: vendors.booked, total: vendors.total })}
          </p>
          <p className="text-sm text-ink-secondary">
            {t('dashboard.vendors.agreed', { amount: formatRupees(vendors.bookedAmount) })}
          </p>
        </>
      )}
    </Tile>
  );
}

export function PhotosTile({ photos }: { photos: Dashboard['photos'] }) {
  const { t } = useTranslation();
  const number = new Intl.NumberFormat('en-IN');
  return (
    <Tile
      icon={Images}
      title={t('dashboard.photos.title')}
      to="/app/photos"
      action={<CardLink to="/app/photos">{t('dashboard.photos.qr')}</CardLink>}
    >
      <p className="text-lg font-semibold text-ink">
        {photos.count === 0
          ? t('dashboard.photos.none')
          : t('dashboard.photos.count', { count: photos.count })}
      </p>
      <p className="text-sm text-ink-secondary">
        {t('dashboard.photos.uploaded', {
          done: number.format(photos.count),
          limit: number.format(photos.limit),
        })}
      </p>
      <p className="text-sm font-medium text-ink-secondary">
        {t(photos.uploadsOpen ? 'dashboard.photos.open' : 'dashboard.photos.paused')}
      </p>
    </Tile>
  );
}

export function LiveTile({ live }: { live: Dashboard['live'] }) {
  const { t } = useTranslation();
  const state = live.visibleStreams > 0 ? 'liveNow' : live.total > 0 ? 'hidden' : 'notSet';
  return (
    <Tile
      icon={Video}
      title={t('dashboard.live.title')}
      to="/app/live"
      action={
        <CardLink to="/app/live">
          {t(state === 'notSet' ? 'dashboard.live.add' : 'dashboard.live.manage')}
          {state === 'notSet' ? '' : ' →'}
        </CardLink>
      }
    >
      <p className="text-lg font-semibold text-ink">{t(`dashboard.live.${state}`)}</p>
      {state === 'notSet' && (
        <p className="text-sm text-ink-secondary">{t('dashboard.live.help')}</p>
      )}
    </Tile>
  );
}

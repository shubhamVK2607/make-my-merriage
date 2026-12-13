// The Venue card on the right of the event page (plan events.md 2.4, owner's change): a 3 px burgundy top border,
// the map, the venue name, the address and a full-width outlined "Open in Google Maps" button that opens a new
// tab. The map is the real Google map (zoom and drag) when the server has a key and the event has a venue name
// or an address; otherwise, or if the frame cannot load, it is the map-style picture. The button is always there
// when there is a link. The link follows `venueMapLink`: the saved map link, else a Google Maps search link made from
// the venue name and address, else no button. With no venue at all, a stone panel says "No venue yet".
// Hover and keyboard focus inside the card: burgundy border, bigger shadow and a 2 px lift (not with "reduce motion").
import type { Event } from '@mmm/shared';
import { ExternalLink, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppConfig } from '@/features/config/hooks/useAppConfig';
import { embedMapUrl } from '../embedMap';
import { outlineLinkButton } from '../styles';
import { hasVenue, venueMapLink, venueText } from '../venueLink';
import { EmbeddedMap } from './EmbeddedMap';
import { MapPicture } from './MapPicture';

const cardClass = [
  'flex h-full flex-col rounded-xl border border-card-border border-t-[3px] border-t-burgundy bg-white p-5 shadow-sm',
  'transition-[translate,box-shadow,border-color] duration-150 ease-out',
  'hover:border-burgundy hover:shadow-md motion-safe:hover:-translate-y-0.5',
  'focus-within:border-burgundy focus-within:shadow-md motion-safe:focus-within:-translate-y-0.5',
].join(' ');

export function VenueCard({ event }: { event: Event }) {
  const { t } = useTranslation();
  const link = venueMapLink(event);
  const config = useAppConfig();
  const mapSrc = embedMapUrl(config.data?.googleMapsEmbedKey, event);

  return (
    <section aria-labelledby="venue-title" className={cardClass}>
      <h2 id="venue-title" className="mb-4 text-lg leading-6 font-semibold text-ink">
        {t('events.detail.venue')}
      </h2>

      {hasVenue(event) ? (
        <>
          {/* A new key (new venue text) starts a fresh frame and a fresh wait. */}
          {mapSrc ? (
            <EmbeddedMap
              key={mapSrc}
              src={mapSrc}
              title={t('events.detail.mapTitle', { place: venueText(event) })}
            />
          ) : (
            <MapPicture />
          )}
          {event.venueName && (
            <p className="mt-4 text-base leading-6 font-semibold break-words text-ink">
              {event.venueName}
            </p>
          )}
          {event.address && (
            <p
              className={`${event.venueName ? 'mt-1' : 'mt-4'} text-sm break-words text-ink-secondary`}
            >
              {event.address}
            </p>
          )}
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className={`${outlineLinkButton} mt-5`}
            >
              <span>{t('events.detail.openMap')}</span>
              <ExternalLink aria-hidden="true" className="size-4" strokeWidth={1.75} />
              <span className="sr-only">{t('events.detail.newTab')}</span>
            </a>
          )}
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-lg bg-stone-frame px-4 py-10 text-center">
          <MapPin aria-hidden="true" className="size-7 text-burgundy" strokeWidth={1.5} />
          <p className="text-sm font-medium text-ink-secondary">{t('events.list.noVenue')}</p>
        </div>
      )}
    </section>
  );
}

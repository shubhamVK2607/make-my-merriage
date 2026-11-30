// One tilted photo card in the stack. Every photo is loaded once and laid on top of the others;
// only the current one is visible, so changing album cross-fades the image.
// Hover brings the card to the front, straightens it and lifts it.
import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { likes, pictures, pictureSrc, type PictureKey } from './photoAlbums';

// Position, size and tilt of the three cards (from the design). Slot 2 is in front.
const slots = [
  {
    card: 'top-0 left-0 z-10 w-[93%] -rotate-4 tablet:w-[380px]',
    photo: 'h-[175px] tablet:h-[220px]',
  },
  {
    card: 'top-36 right-0 z-20 w-[90%] rotate-3 tablet:top-40 tablet:w-[370px]',
    photo: 'h-[170px] tablet:h-[215px]',
  },
  {
    card: 'top-72 left-1 z-30 w-[88%] -rotate-1 tablet:top-80 tablet:left-2 tablet:w-[360px]',
    photo: 'h-[165px] tablet:h-[205px]',
  },
] as const;

type Props = { slot: 0 | 1 | 2; picture: PictureKey };

export function PhotoCard({ slot, picture }: Props) {
  const { t } = useTranslation();
  const { card, photo } = slots[slot];

  return (
    <figure
      className={`absolute rounded-lg border border-card-border bg-white p-2.5 pb-3 shadow-md hover:z-40 hover:rotate-0 hover:shadow-xl motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-2 ${card}`}
    >
      <div className={`relative w-full overflow-hidden rounded bg-stone-muted ${photo}`}>
        {pictures.map((key) => {
          const visible = key === picture;
          return (
            <img
              key={key}
              src={pictureSrc(key)}
              alt={visible ? t(`landing.photos.pictures.${key}.alt`) : ''}
              aria-hidden={!visible || undefined}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${
                visible ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
        <span className="absolute right-2 bottom-2 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[13px] font-semibold text-ink shadow-xs">
          <Heart aria-hidden="true" className="size-3.5 fill-burgundy text-burgundy" />
          <span aria-hidden="true">{likes[picture]}</span>
          <span className="sr-only">{t('landing.photos.likes', { count: likes[picture] })}</span>
        </span>
      </div>
      {/* key={picture} replays the fade when the caption changes. */}
      <figcaption
        key={picture}
        className="px-1 pt-2 text-[13px] text-ink-secondary motion-safe:animate-fade-in"
      >
        {t(`landing.photos.pictures.${picture}.caption`)}
      </figcaption>
    </figure>
  );
}

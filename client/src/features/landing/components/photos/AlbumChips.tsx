// Album buttons (Haldi 48, Mehndi 36, ...). Picking one changes the photos in the stack.
import { useTranslation } from 'react-i18next';
import { albums, type AlbumKey } from './photoAlbums';

type Props = { selected: AlbumKey; onSelect: (album: AlbumKey) => void };

export function AlbumChips({ selected, onSelect }: Props) {
  const { t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t('landing.photos.albumsLabel')}
      className="mt-10 flex flex-wrap items-center gap-2"
    >
      {albums.map((album) => {
        const active = album === selected;
        return (
          <button
            key={album}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(album)}
            className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium shadow-2xs transition-colors ${
              active
                ? 'border-burgundy bg-white text-burgundy'
                : 'border-card-border bg-white/60 text-ink hover:bg-stone-frame'
            }`}
          >
            <span>{t(`landing.photos.albums.${album}.name`)}</span>
            <span className="font-normal text-ink-secondary">
              {t(`landing.photos.albums.${album}.count`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

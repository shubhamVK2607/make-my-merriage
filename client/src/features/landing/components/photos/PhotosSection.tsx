// "Photos" section: text, steps and album buttons on the left; the photo stack and QR card on the right.
// Phones and tablets show the two columns one under the other.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inner } from '../../classes';
import { Reveal } from '../Reveal';
import { AlbumChips } from './AlbumChips';
import { PhotoStack } from './PhotoStack';
import { PhotoSteps } from './PhotoSteps';
import { QrCard } from './QrCard';
import type { AlbumKey } from './photoAlbums';

export function PhotosSection() {
  const { t } = useTranslation();
  const [album, setAlbum] = useState<AlbumKey>('haldi');

  return (
    <section
      id="photos"
      className="w-full scroll-mt-16 overflow-hidden border-b border-card-border bg-stone pt-16 pb-12"
    >
      <div
        className={`${inner} grid grid-cols-1 items-center gap-12 desktop:grid-cols-12 desktop:gap-8`}
      >
        <Reveal className="flex flex-col desktop:col-span-6">
          <p className="text-[13px] font-medium tracking-[0.12em] text-burgundy uppercase">
            {t('landing.photos.eyebrow')}
          </p>
          <h2 className="mt-3 text-4xl leading-[1.15] font-semibold tracking-tight text-ink tablet:text-5xl">
            <span className="tablet:whitespace-nowrap">{t('landing.photos.line1')}</span>
            <br />
            <span>{t('landing.photos.line2')}</span>
          </h2>
          <p className="mt-6 mb-8 text-lg leading-relaxed text-ink-secondary tablet:text-[19px]">
            {t('landing.photos.intro')}
          </p>
          <PhotoSteps />
          <AlbumChips selected={album} onSelect={setAlbum} />
        </Reveal>

        <Reveal className="flex flex-col items-center pt-4 pb-12 desktop:col-span-6 desktop:items-end">
          <PhotoStack album={album} />
          <QrCard />
        </Reveal>
      </div>
    </section>
  );
}

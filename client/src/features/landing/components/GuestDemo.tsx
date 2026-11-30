// "Guests just open a link": a pretend guest phone. Tapping Yes adds this family to the live
// Haldi count, No takes them off again. Nothing is sent anywhere; it is a demo.
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { inner, section, sectionTitle } from '../classes';
import { CheckItem } from './CheckItem';
import { Reveal } from './Reveal';

// Demo numbers only (not app limits).
const BASE_HALDI_COUNT = 64;
const MIN_GUESTS = 1;
const MAX_GUESTS = 8;

const points = ['a', 'b', 'c'] as const;

export function GuestDemo() {
  const { t } = useTranslation();
  const k = 'landing.guestDemo';

  return (
    <section id="guest-page" className={`${section} scroll-mt-16`}>
      <Reveal className={inner}>
        <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-card-border bg-white p-8 shadow-sm tablet:p-12 desktop:grid-cols-12">
          <div className="flex flex-col gap-4 desktop:col-span-6">
            <h2 className={sectionTitle}>{t(`${k}.title`)}</h2>
            <p className="text-lg text-ink-secondary">{t(`${k}.subtitle`)}</p>
            <ul className="mt-4 flex flex-col gap-3.5 text-sm font-medium text-ink">
              {points.map((point) => (
                <CheckItem key={point} className="items-center">
                  {t(`${k}.points.${point}`)}
                </CheckItem>
              ))}
            </ul>
          </div>
          <PhoneDemo />
        </div>
      </Reveal>
    </section>
  );
}

function PhoneDemo() {
  const { t } = useTranslation();
  const [guests, setGuests] = useState(2);
  const [reply, setReply] = useState<'yes' | 'no' | null>(null);
  const liveCount = BASE_HALDI_COUNT + (reply === 'yes' ? 1 : 0);

  const stepButton =
    'size-6 cursor-pointer rounded-full bg-stone-frame text-xs font-bold text-ink transition-colors hover:bg-card-border disabled:cursor-not-allowed disabled:opacity-40';
  const replyButton = 'flex-1 cursor-pointer rounded-lg py-2 text-xs transition-colors';

  return (
    <div className="flex flex-col items-center justify-center gap-6 tablet:flex-row desktop:col-span-6">
      <div className="flex w-full max-w-[280px] flex-col gap-4 rounded-2xl border border-card-border bg-stone p-5 shadow-md">
        <div className="mx-auto h-1 w-10 rounded-full bg-card-border" />
        <div>
          <p className="text-[10px] font-bold tracking-wider text-ink-secondary uppercase">
            {t('landing.guestCard.greeting')}
          </p>
          <p className="mt-0.5 font-display text-2xl font-bold text-burgundy">
            {t('landing.guestCard.couple')}
          </p>
        </div>

        <div className="flex flex-col gap-3.5 rounded-xl border border-card-border bg-white p-4 shadow-2xs">
          <div>
            <p className="text-xs font-bold text-ink">{t('landing.guestCard.event')}</p>
            <p className="text-[11px] text-ink-secondary">{t('landing.guestCard.time')}</p>
          </div>

          <div className="flex items-center justify-between border-t border-stone-frame pt-1">
            <span className="text-xs text-ink-secondary">{t('landing.guestDemo.attending')}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={t('landing.guestDemo.fewer')}
                disabled={guests <= MIN_GUESTS}
                onClick={() => setGuests((n) => n - 1)}
                className={stepButton}
              >
                -
              </button>
              <span aria-live="polite" className="w-3 text-center text-xs font-semibold text-ink">
                {guests}
              </span>
              <button
                type="button"
                aria-label={t('landing.guestDemo.more')}
                disabled={guests >= MAX_GUESTS}
                onClick={() => setGuests((n) => n + 1)}
                className={stepButton}
              >
                +
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                aria-pressed={reply === 'yes'}
                onClick={() => setReply('yes')}
                className={`${replyButton} bg-burgundy font-semibold text-white shadow-xs hover:bg-burgundy-dark`}
              >
                {t('landing.guestCard.yes')}
              </button>
              <button
                type="button"
                aria-pressed={reply === 'no'}
                onClick={() => setReply('no')}
                className={`${replyButton} bg-stone-frame font-medium text-ink-secondary hover:bg-card-border`}
              >
                {t('landing.guestCard.no')}
              </button>
            </div>
            {/* Always present (even when empty) so screen readers announce the message when it appears. */}
            <p aria-live="polite" className="text-center text-[11px] font-medium text-teal">
              {reply && <span className="mt-3.5 block">{t('landing.guestDemo.saved')}</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Live counter that reacts to the reply above. */}
      <div className="flex min-w-[200px] flex-col gap-1 rounded-xl border border-card-border bg-white p-5 shadow-md">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-teal" />
          <span className="text-[10px] font-bold tracking-wider text-ink-secondary uppercase">
            {t('landing.guestDemo.liveLabel')}
          </span>
        </div>
        <p aria-live="polite" className="text-base font-semibold text-ink">
          <Trans
            i18nKey="landing.guestDemo.liveCount"
            values={{ count: liveCount }}
            components={{ b: <span className="font-bold text-teal" /> }}
          />
        </p>
      </div>
    </div>
  );
}

// "Private by design": four short promises about privacy.
import { Images, Link, Lock, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { inner, lift, section } from '../classes';
import { Reveal } from './Reveal';

const cards = [
  { key: 'invite', Icon: Lock },
  { key: 'accounts', Icon: Link },
  { key: 'family', Icon: Users },
  { key: 'photos', Icon: Images },
] as const;

export function PrivacyCards() {
  const { t } = useTranslation();
  const k = 'landing.privacy';

  return (
    <section id="privacy" className={`${section} scroll-mt-16`}>
      <Reveal className={inner}>
        <div className="mb-10 max-w-2xl">
          <h2 className="text-[36px] leading-tight font-semibold tracking-tight text-ink">
            {t(`${k}.title`)}
          </h2>
          <p className="mt-1 text-lg text-ink-secondary">{t(`${k}.subtitle`)}</p>
        </div>

        <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-4">
          {cards.map(({ key, Icon }) => (
            <li
              key={key}
              className={`flex flex-col gap-3 rounded-2xl border border-card-border bg-white p-6 shadow-xs ${lift}`}
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-stone-frame text-burgundy">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="text-base font-semibold text-ink">{t(`${k}.cards.${key}.title`)}</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {t(`${k}.cards.${key}.text`)}
              </p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

// "Three steps" cards, followed by the row of three big numbers.
import { CalendarDays, ChartLine, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { inner, lift, section, sectionTitle } from '../classes';
import { Reveal } from './Reveal';

const steps = [
  { key: 'setup', Icon: CalendarDays },
  { key: 'invite', Icon: Send },
  { key: 'watch', Icon: ChartLine },
] as const;

const stats = ['ceremonies', 'link', 'apps'] as const;

export function HowItWorks() {
  const { t } = useTranslation();
  const k = 'landing.steps';

  return (
    <section id="how-it-works" className={`${section} scroll-mt-16`}>
      <div className={inner}>
        <Reveal>
          <h2 className={`${sectionTitle} mb-10 max-w-2xl`}>{t(`${k}.title`)}</h2>
          <ol className="mb-16 grid grid-cols-1 gap-6 tablet:grid-cols-3">
            {steps.map(({ key, Icon }) => (
              <li
                key={key}
                className={`flex flex-col gap-4 rounded-2xl border border-card-border bg-white p-8 shadow-xs ${lift}`}
              >
                <div className="flex items-center justify-between">
                  <span aria-hidden="true" className="text-4xl font-bold text-card-border">
                    {t(`${k}.${key}.number`)}
                  </span>
                  <span className="flex size-10 items-center justify-center rounded-full bg-stone-frame text-burgundy">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-ink">{t(`${k}.${key}.title`)}</h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {t(`${k}.${key}.text`)}
                </p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal>
          <dl className="grid grid-cols-1 border-t border-card-border pt-6 tablet:grid-cols-3">
            {stats.map((key, index) => (
              <div
                key={key}
                className={`flex flex-col-reverse items-center py-4 text-center ${
                  index < stats.length - 1 ? 'tablet:border-r tablet:border-card-border' : ''
                }`}
              >
                <dt className="mt-2 text-sm text-ink-secondary">{t(`${k}.stats.${key}.label`)}</dt>
                <dd className="text-[64px] leading-none font-semibold tracking-tight text-ink">
                  {t(`${k}.stats.${key}.value`)}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

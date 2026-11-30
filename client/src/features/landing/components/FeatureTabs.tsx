// "Everything the wedding needs": five tabs, each showing three points and a small preview.
// Keyboard: arrow keys, Home and End move between tabs (standard tabs pattern).
import { Camera, CalendarDays, Mail, SquareCheck, Users } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { inner, section, sectionTitle } from '../classes';
import { CheckItem } from './CheckItem';
import { FeaturePreview, type FeatureKey } from './FeaturePreview';
import { Reveal } from './Reveal';

const tabs = [
  { key: 'events', Icon: CalendarDays },
  { key: 'guests', Icon: Users },
  { key: 'invitations', Icon: Mail },
  { key: 'tasks', Icon: SquareCheck },
  { key: 'photos', Icon: Camera },
] as const satisfies readonly { key: FeatureKey; Icon: unknown }[];

const points = ['a', 'b', 'c'] as const;

export function FeatureTabs() {
  const { t } = useTranslation();
  const [active, setActive] = useState<FeatureKey>('events');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Move focus and selection to another tab with the keyboard.
  function onKeyDown(event: KeyboardEvent, index: number) {
    const last = tabs.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % tabs.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + tabs.length) % tabs.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(tabs[next]!.key);
    tabRefs.current[next]?.focus();
  }

  return (
    <section id="features" className={`${section} scroll-mt-16`}>
      <Reveal className={inner}>
        <h2 className={`${sectionTitle} mb-8`}>{t('landing.features.title')}</h2>

        <div
          role="tablist"
          aria-label={t('landing.features.tabsLabel')}
          className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-card-border tablet:gap-x-8"
        >
          {tabs.map(({ key, Icon }, index) => {
            const selected = key === active;
            return (
              <button
                key={key}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`feature-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="feature-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(key)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`relative inline-flex cursor-pointer items-center gap-2 pb-3 text-sm transition-colors ${
                  selected
                    ? 'font-semibold text-burgundy'
                    : 'font-medium text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon aria-hidden="true" className="size-4.5" />
                <span>{t(`landing.features.${key}.tab`)}</span>
                {selected && (
                  <span className="absolute bottom-0 left-0 h-[2px] w-full bg-burgundy" />
                )}
              </button>
            );
          })}
        </div>

        {/* key={active} remounts the panel so it fades in each time the tab changes. */}
        <div
          key={active}
          id="feature-panel"
          role="tabpanel"
          aria-labelledby={`feature-tab-${active}`}
          className="grid grid-cols-1 items-center gap-8 motion-safe:animate-fade-in desktop:grid-cols-12"
        >
          <div className="flex flex-col gap-4 desktop:col-span-5">
            <h3 className="text-2xl font-semibold text-ink">
              {t(`landing.features.${active}.title`)}
            </h3>
            <ul className="mt-2 flex flex-col gap-3 text-base text-ink-secondary">
              {points.map((point) => (
                <CheckItem key={point}>{t(`landing.features.${active}.points.${point}`)}</CheckItem>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-card-border bg-stone-frame p-6 desktop:col-span-7">
            <FeaturePreview feature={active} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

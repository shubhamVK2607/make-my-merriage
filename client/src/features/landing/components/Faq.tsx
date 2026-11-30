// Frequently asked questions as an accordion. Only one answer is open at a time; the first starts open.
import { Minus, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inner, section, sectionTitle } from '../classes';
import { Reveal } from './Reveal';

const questions = ['accounts', 'events', 'family', 'photos', 'privacy', 'languages'] as const;
type QuestionKey = (typeof questions)[number];

export function Faq() {
  const { t } = useTranslation();
  // The open question, or null when all are closed.
  const [openKey, setOpenKey] = useState<QuestionKey | null>(questions[0]);

  return (
    <section id="faq" className={`${section} scroll-mt-16`}>
      <Reveal className={inner}>
        <div className="mx-auto flex max-w-3xl flex-col gap-3.5">
          <h2 className={`${sectionTitle} mb-4 text-center tablet:text-4xl`}>
            {t('landing.faq.title')}
          </h2>
          {questions.map((key) => (
            <FaqItem
              key={key}
              id={key}
              open={openKey === key}
              onToggle={() => setOpenKey((current) => (current === key ? null : key))}
            />
          ))}
        </div>
      </Reveal>
    </section>
  );
}

type FaqItemProps = { id: QuestionKey; open: boolean; onToggle: () => void };

function FaqItem({ id, open, onToggle }: FaqItemProps) {
  const { t } = useTranslation();
  const answerId = useId();
  const Icon = open ? Minus : Plus;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-white p-6 shadow-xs transition-colors ${
        open ? 'border-silver' : 'border-card-border'
      }`}
    >
      {/* Burgundy bar on the left edge of the open item. Drawn on top so the text does not move. */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[3px] bg-burgundy transition-opacity ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={answerId}
          onClick={onToggle}
          className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
        >
          <span className="text-base font-semibold text-ink">{t(`landing.faq.items.${id}.q`)}</span>
          <span
            className={`flex size-7 shrink-0 items-center justify-center rounded-full bg-stone-frame ${
              open ? 'text-ink' : 'text-ink-secondary'
            }`}
          >
            <Icon aria-hidden="true" className="size-3.5" strokeWidth={2} />
          </span>
        </button>
      </h3>
      {/* Grows from 0 to its full height. The closed answer is hidden from keyboard and screen readers. */}
      <div
        id={answerId}
        inert={!open}
        className={`grid motion-safe:transition-[grid-template-rows,visibility] motion-safe:duration-300 motion-safe:ease-out ${
          open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <p className="pt-3 text-sm leading-relaxed text-ink-secondary">
            {t(`landing.faq.items.${id}.a`)}
          </p>
        </div>
      </div>
    </div>
  );
}

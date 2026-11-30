// "Stop juggling chats, notebooks and spreadsheets": pick a question, then compare the messy
// "Before" card with the instant answer from Make My Marriage.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inner } from '../../classes';
import { useTabKeys } from '../../hooks/useTabKeys';
import { Reveal } from '../Reveal';
import { AnswerCard } from './AnswerCard';
import { questions, type QuestionKey } from './questions';
import { BeforeCard } from './BeforeCard';

export function QuestionCompare() {
  const { t } = useTranslation();
  const [question, setQuestion] = useState<QuestionKey>('haldi');
  const { onKeyDown, setTabRef } = useTabKeys(questions.length, (index) =>
    setQuestion(questions[index]!),
  );

  return (
    <section className="w-full overflow-hidden border-b border-card-border bg-stone py-16">
      <div className={`${inner} flex flex-col items-center`}>
        <Reveal className="mb-8 max-w-3xl text-center">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-ink tablet:text-4xl desktop:text-[40px]">
            {t('landing.compare.title')}
          </h2>
          <p className="mt-3 text-base text-ink-secondary tablet:text-lg">
            {t('landing.compare.subtitle')}
          </p>
        </Reveal>

        <div
          role="tablist"
          aria-label={t('landing.compare.questionsLabel')}
          className="mb-10 flex w-full max-w-6xl flex-wrap items-center justify-center gap-2.5 tablet:gap-3"
        >
          {questions.map((key, index) => {
            const selected = key === question;
            return (
              <button
                key={key}
                ref={setTabRef(index)}
                id={`question-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="question-answer"
                tabIndex={selected ? 0 : -1}
                onClick={() => setQuestion(key)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`flex h-10 cursor-pointer items-center justify-center rounded-full border px-5 text-sm transition-all ${
                  selected
                    ? 'border-burgundy bg-white font-semibold text-ink shadow-sm'
                    : 'border-card-border bg-white/70 font-medium text-ink-secondary hover:bg-white hover:text-ink'
                }`}
              >
                {t(`landing.compare.questions.${key}`)}
              </button>
            );
          })}
        </div>

        {/* Side by side from 768 px (as in the design); stacked on smaller screens. */}
        <div className="grid w-full max-w-6xl grid-cols-1 items-stretch gap-6 min-[48rem]:grid-cols-2">
          <Reveal>
            <BeforeCard />
          </Reveal>
          <Reveal>
            <AnswerCard question={question} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

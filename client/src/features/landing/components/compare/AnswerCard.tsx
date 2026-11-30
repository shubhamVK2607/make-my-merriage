// "With Make My Marriage" card. All four answers sit in the same spot on top of each other,
// so the card is always as tall as the longest one and switching answers is a soft cross-fade.
import { CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AnswerView } from './AnswerViews';
import { questions, type QuestionKey } from './questions';

export function AnswerCard({ question }: { question: QuestionKey }) {
  const { t } = useTranslation();

  return (
    <div
      id="question-answer"
      role="tabpanel"
      aria-labelledby={`question-tab-${question}`}
      className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-t-[3px] border-card-border border-t-burgundy bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md motion-safe:transition-all motion-safe:hover:-translate-y-0.5"
    >
      <h3 className="text-xs font-semibold tracking-wider text-burgundy uppercase">
        {t('landing.compare.after.label')}
      </h3>

      <div className="grid flex-1 items-center">
        {questions.map((key) => {
          const active = key === question;
          return (
            <div
              key={key}
              inert={!active}
              className={`col-start-1 row-start-1 motion-safe:transition-[opacity,visibility] motion-safe:duration-300 ${
                active ? 'visible opacity-100' : 'invisible opacity-0'
              }`}
            >
              <AnswerView question={key} />
            </div>
          );
        })}
      </div>

      <div className="flex items-center border-t border-card-border pt-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-light px-3 py-1.5 text-xs font-semibold text-teal">
          <CircleCheck aria-hidden="true" className="size-4" />
          {t('landing.compare.after.footer')}
        </span>
      </div>
    </div>
  );
}

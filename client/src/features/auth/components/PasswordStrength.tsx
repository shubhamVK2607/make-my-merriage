// The strength hint under the Sign up password: a 4-part bar, then either a grey hint line (nothing
// typed yet) or a checklist of the three rules. Met rules get a teal tick. After a refused send,
// unmet rules get a red cross and the filled bar parts turn red until all three rules are met.
import { Circle, CircleCheck, CircleX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PASSWORD_RULES, passwordStrength, STRENGTH_PARTS } from '../passwordStrength';

const parts = Array.from({ length: STRENGTH_PARTS }, (_, i) => i);

export function PasswordStrength({ password, refused }: { password: string; refused: boolean }) {
  const { t } = useTranslation();
  const { rules, ok, filled } = passwordStrength(password);
  const fill = refused && !ok ? 'bg-error' : 'bg-teal';

  return (
    <div className="mt-2">
      {/* The checklist says the same in words, so screen readers skip the bar. */}
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {parts.map((i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-colors ${i < filled ? fill : 'bg-stone-muted'}`}
          />
        ))}
      </div>

      {password === '' ? (
        <p className="mt-2 text-xs text-ink-secondary">{t('auth.strength.hint')}</p>
      ) : (
        <ul className="mt-2.5 flex flex-col gap-1.5">
          {PASSWORD_RULES.map((rule) => {
            const state = rules[rule] ? 'met' : refused ? 'failed' : 'open';
            const Icon = state === 'met' ? CircleCheck : state === 'failed' ? CircleX : Circle;
            return (
              <li
                key={rule}
                data-state={state}
                className={`flex items-center gap-2 text-[13px] ${
                  state === 'failed' ? 'font-medium text-error' : 'text-ink'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`size-4 shrink-0 ${
                    state === 'met'
                      ? 'text-teal'
                      : state === 'failed'
                        ? 'text-error'
                        : 'text-ink-secondary/60'
                  }`}
                />
                <span>{t(`auth.strength.${rule}`)}</span>
                <span className="sr-only">
                  {t(state === 'met' ? 'auth.strength.met' : 'auth.strength.notMet')}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

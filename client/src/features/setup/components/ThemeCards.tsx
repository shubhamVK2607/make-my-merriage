// The three theme cards (plan setup.md 2.5, PRD THEME-3): a small sketch of a guest page in each theme's
// colours, the name and a short line. It works like radio buttons: arrow keys move and choose, and only the
// chosen card is in the Tab order.
import { useRef, type KeyboardEvent } from 'react';
import { THEMES, type Theme } from '@mmm/shared';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import '@/themes/celebration.css';
import '@/themes/royal.css';
import '@/themes/traditional.css';

interface ThemeCardsProps {
  value: Theme;
  onChange: (theme: Theme) => void;
  disabled: boolean;
}

/** A tiny guest page: a title bar, two lines of text and a button, in the theme's colours. */
function Sketch({ theme }: { theme: Theme }) {
  return (
    <div
      data-theme={theme}
      aria-hidden="true"
      className="mb-2.5 flex h-20 w-full flex-col justify-between overflow-hidden rounded-lg border border-card-border bg-(--theme-background) p-2 tablet:h-28"
    >
      <div className="mx-auto h-3 w-3/4 rounded bg-(--theme-primary) opacity-80 tablet:h-4" />
      <div className="my-auto flex w-full flex-col gap-1">
        <div className="h-1.5 w-full rounded bg-(--theme-text) opacity-15 tablet:h-2" />
        <div className="mx-auto h-1.5 w-5/6 rounded bg-(--theme-text) opacity-15 tablet:h-2" />
      </div>
      <div className="mx-auto h-2.5 w-2/3 rounded bg-(--theme-accent) tablet:h-3" />
    </div>
  );
}

export function ThemeCards({ value, onChange, disabled }: ThemeCardsProps) {
  const { t } = useTranslation();
  const cards = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    const move = moves[event.key];
    if (move === undefined || disabled) return;
    event.preventDefault();
    const index = THEMES.indexOf(value);
    const next = (index + move + THEMES.length) % THEMES.length;
    const theme = THEMES[next];
    if (!theme) return;
    onChange(theme);
    cards.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={t('weddingSetup.look.themesLabel')}
      onKeyDown={onKeyDown}
      className="grid grid-cols-3 gap-2 tablet:gap-3"
    >
      {THEMES.map((theme, index) => {
        const checked = theme === value;
        return (
          <button
            key={theme}
            ref={(el) => {
              cards.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(theme)}
            className={`relative min-w-0 rounded-xl bg-white p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 tablet:p-2.5 ${
              checked
                ? 'border-2 border-burgundy shadow-sm'
                : 'border border-card-border enabled:hover:border-silver'
            }`}
          >
            {checked && (
              <span
                aria-hidden="true"
                className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-burgundy text-white shadow-sm"
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
            )}
            <Sketch theme={theme} />
            <span
              className={`block text-[13px] leading-tight font-semibold ${
                checked ? 'text-burgundy' : 'text-ink'
              }`}
            >
              {t(`weddingSetup.look.themes.${theme}.name`)}
            </span>
            <span className="mt-0.5 block text-[11px] leading-tight text-ink-secondary">
              {t(`weddingSetup.look.themes.${theme}.line`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

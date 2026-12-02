// A labelled text input: an optional icon on the left, red border and a red line under it on error, and a
// grey look while the form is sending (read-only). 48 px tall; 16 px text on phones so iPhones do not zoom in.
// With `prefix` or `suffix` (for example `https://` and `.makemymarriage.com` around a website address),
// the grey text sits inside the box next to the input, and the box draws the border instead of the input.
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { CircleAlert, type LucideIcon } from 'lucide-react';

export interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id' | 'prefix'> {
  id: string;
  label: string;
  icon?: LucideIcon;
  /** The red line under the field (already translated; may hold a link). It also turns the border red. */
  error?: ReactNode;
  /** A red border with no line, for example on a wrong login. */
  invalid?: boolean;
  /** Shown on the right of the label, for example "Forgot password?". */
  labelAction?: ReactNode;
  /** Shown inside the input on the right, for example the show/hide password button. */
  trailing?: ReactNode;
  /** A grey help line under the field (hidden while the error line shows). */
  hint?: string;
  /** Shown under the field (and under the error line), for example a "Coming soon" note. */
  below?: ReactNode;
  /** Grey text inside the box before the input. */
  prefix?: string;
  /** Grey text inside the box after the input. */
  suffix?: string;
}

// A red field is already red, so its focus ring is thicker to stay visible.
// outline-hidden keeps an outline that only Windows high-contrast mode shows.
const borderOk = 'border-card-border';
const borderError = 'border-error';
const focusOk = 'focus:border-burgundy focus:ring-1 focus:ring-burgundy';
const focusError = 'focus:border-error focus:ring-2 focus:ring-error';
const focusWithinOk = 'focus-within:border-burgundy focus-within:ring-1 focus-within:ring-burgundy';
const focusWithinError = 'focus-within:border-error focus-within:ring-2 focus-within:ring-error';

export function TextField({
  id,
  label,
  icon: Icon,
  error,
  invalid = false,
  labelAction,
  trailing,
  hint,
  below,
  prefix,
  suffix,
  readOnly,
  className = '',
  ...inputProps
}: TextFieldProps) {
  const hasError = Boolean(error) || invalid;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  const affixed = Boolean(prefix || suffix);
  const background = readOnly ? 'cursor-not-allowed bg-stone' : 'bg-white';
  const textSize = 'text-base text-ink tablet:text-sm';

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {labelAction}
      </div>
      {affixed ? (
        <div
          className={`flex h-12 w-full items-center rounded-[10px] border px-3.5 transition-colors ${
            hasError ? `${borderError} ${focusWithinError}` : `${borderOk} ${focusWithinOk}`
          } ${background}`}
        >
          {prefix && (
            <span aria-hidden="true" className={`shrink-0 text-ink-secondary ${textSize}`}>
              {prefix}
            </span>
          )}
          <input
            id={id}
            readOnly={readOnly}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={`h-full min-w-0 flex-1 bg-transparent px-0.5 font-medium focus:outline-hidden ${textSize} ${
              readOnly ? 'cursor-not-allowed' : ''
            } ${className}`}
            {...inputProps}
          />
          {suffix && (
            <span
              aria-hidden="true"
              className={`max-w-[60%] shrink-0 truncate text-ink-secondary ${textSize}`}
            >
              {suffix}
            </span>
          )}
        </div>
      ) : (
        <div className="relative flex items-center">
          {Icon && (
            <Icon
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 size-[18px] text-ink-secondary"
              strokeWidth={1.75}
            />
          )}
          <input
            id={id}
            readOnly={readOnly}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={`h-12 w-full rounded-[10px] border transition-colors placeholder:text-ink-secondary/70 focus:outline-hidden ${textSize} ${
              Icon ? 'pl-10' : 'pl-3.5'
            } ${trailing ? 'pr-11' : 'pr-4'} ${
              hasError ? `${borderError} ${focusError}` : `${borderOk} ${focusOk}`
            } ${background} ${className}`}
            {...inputProps}
          />
          {trailing}
        </div>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-error">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-xs text-ink-secondary">
          {hint}
        </p>
      )}
      {below}
    </div>
  );
}

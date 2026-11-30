// A labelled text input: icon on the left, red border and a red line under it on error, and a grey
// look while the form is sending (read-only). 48 px tall; 16 px text on phones so iPhones do not zoom in.
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { CircleAlert, type LucideIcon } from 'lucide-react';

export interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id'> {
  id: string;
  label: string;
  icon: LucideIcon;
  /** The red line under the field (already translated; may hold a link). It also turns the border red. */
  error?: ReactNode;
  /** A red border with no line, for example on a wrong login. */
  invalid?: boolean;
  /** Shown on the right of the label, for example "Forgot password?". */
  labelAction?: ReactNode;
  /** Shown inside the input on the right, for example the show/hide password button. */
  trailing?: ReactNode;
  /** Shown under the field (and under the error line), for example a "Coming soon" note. */
  below?: ReactNode;
}

export function TextField({
  id,
  label,
  icon: Icon,
  error,
  invalid = false,
  labelAction,
  trailing,
  below,
  readOnly,
  className = '',
  ...inputProps
}: TextFieldProps) {
  const hasError = Boolean(error) || invalid;
  const errorId = `${id}-error`;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative flex items-center">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 size-[18px] text-ink-secondary"
          strokeWidth={1.75}
        />
        <input
          id={id}
          readOnly={readOnly}
          aria-invalid={hasError || undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-12 w-full rounded-[10px] border pl-10 text-base text-ink transition-colors placeholder:text-ink-secondary/70 focus:outline-hidden tablet:text-sm ${
            trailing ? 'pr-11' : 'pr-4'
          } ${
            // A red field is already red, so its focus ring is thicker to stay visible.
            // outline-hidden keeps an outline that only Windows high-contrast mode shows.
            hasError
              ? 'border-error focus:border-error focus:ring-2 focus:ring-error'
              : 'border-card-border focus:border-burgundy focus:ring-1 focus:ring-burgundy'
          } ${readOnly ? 'cursor-not-allowed bg-stone' : 'bg-white'} ${className}`}
          {...inputProps}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-error">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {below}
    </div>
  );
}

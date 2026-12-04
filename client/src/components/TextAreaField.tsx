// A labelled text box of a few lines, with the same look as TextField: red border and a red line under it on
// error, and a grey look while the form is sending (read-only). 16 px text on phones so iPhones do not zoom in.
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

export interface TextAreaFieldProps extends Omit<ComponentPropsWithRef<'textarea'>, 'id'> {
  id: string;
  label: string;
  /** The red line under the field (already translated). It also turns the border red. */
  error?: ReactNode;
  /** Shown on the right of the label, for example "Optional". */
  labelAction?: ReactNode;
}

export function TextAreaField({
  id,
  label,
  error,
  labelAction,
  readOnly,
  rows = 3,
  className = '',
  ...textareaProps
}: TextAreaFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {labelAction}
      </div>
      <textarea
        id={id}
        rows={rows}
        readOnly={readOnly}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`block w-full resize-none rounded-[10px] border px-3.5 py-3 text-base text-ink transition-colors placeholder:text-ink-secondary/70 focus:outline-hidden tablet:text-sm ${
          error
            ? 'border-error focus:border-error focus:ring-2 focus:ring-error'
            : 'border-card-border focus:border-burgundy focus:ring-1 focus:ring-burgundy'
        } ${readOnly ? 'cursor-not-allowed bg-stone' : 'bg-white'} ${className}`}
        {...textareaProps}
      />
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-error">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

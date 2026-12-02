// A banner at the top of a form. `error` is red and read out at once (role="alert").
// `info` is grey with a clock, for notes that are not errors. `notice` is grey with an info icon, for a
// note that does not block (for example "This date has already passed"). Neither grey tone has a role of
// its own: screen readers only read a status area whose text changes after it exists, so to have it read
// out, put it inside an element with role="status" that is always on the page (see LoginForm).
import type { ReactNode } from 'react';
import { CircleAlert, Clock, Info } from 'lucide-react';

const tones = {
  error: {
    role: 'alert',
    box: 'border-error bg-error-soft font-medium text-error-dark',
    Icon: CircleAlert,
    icon: 'text-error',
  },
  info: {
    role: undefined,
    box: 'border-card-border bg-stone-frame text-ink',
    Icon: Clock,
    icon: 'text-ink-secondary',
  },
  notice: {
    role: undefined,
    box: 'border-card-border bg-stone-frame text-ink',
    Icon: Info,
    icon: 'text-ink-secondary',
  },
} as const;

export function Alert({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const { role, box, Icon, icon } = tones[tone];
  return (
    <div
      role={role}
      className={`flex w-full items-center gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-[13px] ${box}`}
    >
      <Icon aria-hidden="true" className={`size-[18px] shrink-0 ${icon}`} />
      <span>{children}</span>
    </div>
  );
}

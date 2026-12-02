// A link that looks like a text link ("View all tasks →") or a button. It only opens a page (owner's answer 4).
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ABOVE_CARD } from './DashCard';

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';

const variants = {
  text: `text-[13px] font-semibold text-burgundy hover:underline ${focus}`,
  solid: `inline-flex h-10 items-center justify-center rounded-[10px] bg-burgundy px-4 text-sm font-semibold text-white transition-colors hover:bg-burgundy-dark ${focus}`,
  outline: `inline-flex h-10 items-center justify-center rounded-[10px] border border-card-border bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-stone ${focus}`,
} as const;

export function CardLink({
  to,
  children,
  variant = 'text',
  className = '',
}: {
  to: string;
  children: ReactNode;
  variant?: keyof typeof variants;
  className?: string;
}) {
  return (
    <Link to={to} className={`${ABOVE_CARD} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}

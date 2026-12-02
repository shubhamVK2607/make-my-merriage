// The white dashboard card: 14 px corners, light border, small shadow. With `interactive` it lifts 2 px on hover
// (not with "reduce motion"). A clickable card uses the "stretched link" pattern: the heading holds the real link
// and stretches over the whole card, and buttons or links inside the card sit above it (`ABOVE_CARD`).
import type { ReactNode } from 'react';
import { Link } from 'react-router';

/** Put this on a button or link inside a clickable card so it stays clickable above the stretched link. */
export const ABOVE_CARD = 'relative z-10';

const STRETCH = 'after:absolute after:inset-0 after:content-[""]';

export function DashCard({
  children,
  interactive = false,
  className = '',
}: {
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}) {
  return (
    <section
      className={`relative rounded-[14px] border border-card-border bg-white p-5 shadow-sm ${
        interactive
          ? 'transition-[transform,box-shadow] duration-200 hover:shadow-md focus-within:shadow-md motion-safe:hover:-translate-y-0.5'
          : ''
      } ${className}`}
    >
      {children}
    </section>
  );
}

/** A card title. With `to`, it is the link that covers the whole card. */
export function CardHeading({
  children,
  to,
  as: Tag = 'h2',
  className = 'text-base font-semibold text-ink',
}: {
  children: ReactNode;
  to?: string;
  as?: 'h2' | 'h3';
  className?: string;
}) {
  return (
    <Tag className={className}>
      {to ? (
        <Link
          to={to}
          className={`${STRETCH} rounded-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy`}
        >
          {children}
        </Link>
      ) : (
        children
      )}
    </Tag>
  );
}

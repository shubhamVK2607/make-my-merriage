// A teal tick followed by a line of text. Used in lists across the landing page.
import { CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';

export function CheckItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <li className={`flex items-start gap-3 ${className}`}>
      <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-teal" />
      <span>{children}</span>
    </li>
  );
}

// Is this website address free? Waits until typing has stopped for a short moment (SLUG_CHECK_DEBOUNCE_MS),
// and does not ask the server about a value that clearly cannot be an address. The query key holds the
// address, so an answer for an older value never shows for the current one.
import { useEffect, useState } from 'react';
import { isValidSlug, SLUG_CHECK_DEBOUNCE_MS } from '@mmm/shared';
import { useQuery } from '@tanstack/react-query';
import { checkSlug } from '../api';

export function slugCheckKey(slug: string) {
  return ['slugCheck', slug] as const;
}

export function useSlugCheck(slug: string, enabled: boolean) {
  const [debounced, setDebounced] = useState(slug);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(slug), SLUG_CHECK_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [slug]);

  const settled = debounced === slug;
  const query = useQuery({
    queryKey: slugCheckKey(debounced),
    queryFn: ({ signal }) => checkSlug(debounced, signal),
    enabled: enabled && settled && isValidSlug(debounced),
    // Free or taken can change at any moment, so an old answer is never trusted for long.
    staleTime: 0,
    retry: false,
  });

  return { ...query, settled };
}

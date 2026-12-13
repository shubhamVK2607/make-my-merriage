// The app settings from the server, asked once and kept until log out. Log out clears the whole cache
// (`useLogout`), so the next login asks again. The data never goes stale on its own and is not read again on tab
// focus. A failure just means "no key": the screens that use it keep working without it.
import { useQuery } from '@tanstack/react-query';
import { getAppConfig } from '../api';

export const APP_CONFIG_QUERY_KEY = ['config'] as const;

export function useAppConfig() {
  return useQuery({
    queryKey: APP_CONFIG_QUERY_KEY,
    queryFn: getAppConfig,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

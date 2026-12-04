// The dashboard's cache key, in its own file: the events hooks clear it after every change, and the dashboard
// hook reads the events, so keeping the key here stops the two hook files from importing each other.
export const DASHBOARD_QUERY_KEY = ['dashboard'] as const;

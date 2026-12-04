// The dashboard answer. Screens only ever read this hook, so swapping the dummy data for the real
// endpoint later changes nothing on screen (plan dashboard.md section 3).
//
// Until GET /api/dashboard exists, parts of it come from real data when the user has a real wedding:
// - the header (`wedding`, plan setup.md 2.7): names, date and city from GET /api/wedding, and the days left
//   worked out here in India time;
// - the events (plan events.md 2.5): `events.total`, the upcoming row (today or later, India time) and the
//   "Add events" checklist step, from GET /api/events (the same `['events']` query as the events page).
// Everything else is still dummy data. With the development-only fake wedding there is no real wedding, so the
// whole answer stays dummy. Delete this merge when GET /api/dashboard is built.
import { useMemo } from 'react';
import type { Dashboard, DashboardEvent, DateOnly, Event } from '@mmm/shared';
import { useQuery } from '@tanstack/react-query';
import { useMe } from '@/features/auth/hooks/useMe';
import { useEvents } from '@/features/events/hooks/useEvents';
import { useWeddingDetails } from '@/features/wedding/hooks/useWeddingDetails';
import { todayInIndia, weddingCountdown } from '@/lib/format';
import { getDashboard } from '../api';
import { DASHBOARD_QUERY_KEY } from '../queryKey';

type DashboardResult = { refetch: () => void } & (
  | { isPending: true; isError: false; data: undefined }
  | { isPending: false; isError: true; data: undefined }
  | { isPending: false; isError: false; data: Dashboard }
);

/**
 * The events still to come (date today or later), in the server's order (date, time, then the order added), as
 * dashboard cards. The card says "Needs venue" when the event still needs details or has no venue (answer 4).
 * The reply numbers come from `counts`, all 0 until the guests feature exists.
 */
export function toDashboardEvents(events: readonly Event[], today: DateOnly): DashboardEvent[] {
  return events
    .filter((event) => event.date >= today)
    .map((event) => ({
      id: event.id,
      name: event.name,
      date: event.date,
      startTime: event.startTime,
      venueName: event.venueName,
      invitedFamilies: event.counts.invitedFamilies,
      peopleConfirmed: event.counts.peopleConfirmed,
      replies: { yes: event.counts.yes, no: event.counts.no, pending: event.counts.pending },
      needsDetails: event.needsDetails || !event.venueName,
    }));
}

export function useDashboard(): DashboardResult {
  const { data: me } = useMe();
  const hasRealWedding = Boolean(me?.wedding);
  const details = useWeddingDetails();
  const events = useEvents({ enabled: hasRealWedding });
  const dashboard = useQuery({ queryKey: DASHBOARD_QUERY_KEY, queryFn: getDashboard });

  const real = hasRealWedding ? details.data : undefined;
  const realEvents = hasRealWedding ? events.data : undefined;
  const data = useMemo(() => {
    if (!dashboard.data || !real || !realEvents) return dashboard.data;
    return {
      ...dashboard.data,
      wedding: {
        ...dashboard.data.wedding,
        brideName: real.brideName,
        groomName: real.groomName,
        date: real.date,
        city: real.city,
        ...weddingCountdown(real.date),
      },
      checklist: { ...dashboard.data.checklist, eventsAdded: realEvents.length > 0 },
      events: {
        total: realEvents.length,
        upcoming: toDashboardEvents(realEvents, todayInIndia()),
      },
    };
  }, [dashboard.data, real, realEvents]);

  const refetch = () => {
    void dashboard.refetch();
    if (hasRealWedding) {
      void details.refetch();
      void events.refetch();
    }
  };

  // A failed refresh of events already shown keeps them (the list page does the same).
  const eventsFailed = events.isError && !events.data;
  if (dashboard.isError || (hasRealWedding && (details.isError || eventsFailed))) {
    return { isPending: false, isError: true, data: undefined, refetch };
  }
  if (!data || (hasRealWedding && (!real || !realEvents))) {
    return { isPending: true, isError: false, data: undefined, refetch };
  }
  return { isPending: false, isError: false, data, refetch };
}

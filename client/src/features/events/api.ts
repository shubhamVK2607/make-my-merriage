// Calls to /api/events (API document section 8, plan events.md section 3).
import type {
  Event,
  EventInput,
  ScheduleItemInput,
  TemplateResult,
  UpdateEventInput,
} from '@mmm/shared';
import { apiFetch } from '@/lib/apiFetch';

const eventPath = (id: string) => `/api/events/${encodeURIComponent(id)}`;

export async function listEvents(): Promise<Event[]> {
  const { items } = await apiFetch<{ items: Event[] }>('/api/events');
  return items;
}

export function getEvent(id: string): Promise<Event> {
  return apiFetch<Event>(eventPath(id));
}

export function createEvent(input: EventInput): Promise<Event> {
  return apiFetch<Event>('/api/events', { method: 'POST', body: input });
}

export function updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
  return apiFetch<Event>(eventPath(id), { method: 'PATCH', body: input });
}

/** The whole schedule replaces the stored one; the server keeps it in time order. */
export function replaceSchedule(id: string, items: ScheduleItemInput[]): Promise<Event> {
  return apiFetch<Event>(`${eventPath(id)}/schedule`, { method: 'PUT', body: { items } });
}

/** 204 also when the event is already gone (plan events.md 3). */
export function deleteEvent(id: string): Promise<void> {
  return apiFetch<void>(eventPath(id), { method: 'DELETE' });
}

export function duplicateEvent(id: string): Promise<Event> {
  return apiFetch<Event>(`${eventPath(id)}/duplicate`, { method: 'POST' });
}

export function applyMithilaTemplate(): Promise<TemplateResult> {
  return apiFetch<TemplateResult>('/api/events/template/mithila', { method: 'POST' });
}

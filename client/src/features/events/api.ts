// Calls to /api/events (API document section 8, plan events.md section 3). Stage B1 needs the list, create,
// update and the Mithila template; the detail, schedule, delete and duplicate calls come with stage B2.
import type { Event, EventInput, TemplateResult, UpdateEventInput } from '@mmm/shared';
import { apiFetch } from '@/lib/apiFetch';

export async function listEvents(): Promise<Event[]> {
  const { items } = await apiFetch<{ items: Event[] }>('/api/events');
  return items;
}

export function createEvent(input: EventInput): Promise<Event> {
  return apiFetch<Event>('/api/events', { method: 'POST', body: input });
}

export function updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
  return apiFetch<Event>(`/api/events/${encodeURIComponent(id)}`, { method: 'PATCH', body: input });
}

export function applyMithilaTemplate(): Promise<TemplateResult> {
  return apiFetch<TemplateResult>('/api/events/template/mithila', { method: 'POST' });
}

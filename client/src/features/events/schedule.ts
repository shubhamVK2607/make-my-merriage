// The schedule as the list sent to PUT /api/events/:id/schedule (plan events.md 2.4): every add, edit or delete
// sends the whole list, always in time order; items with the same time keep their order (answer 2).
// Pure functions, used by ScheduleCard.
import type { ScheduleItem, ScheduleItemInput } from '@mmm/shared';

export interface ScheduleFormValues {
  time: string;
  title: string;
  note: string;
}

export const EMPTY_SCHEDULE_VALUES: ScheduleFormValues = { time: '', title: '', note: '' };

export function itemToValues(item: ScheduleItem): ScheduleFormValues {
  return { time: item.time, title: item.title, note: item.note ?? '' };
}

/** The form's values as one item: text trimmed, an empty note left out. */
export function valuesToItem(values: ScheduleFormValues): ScheduleItemInput {
  const note = values.note.trim();
  const item: ScheduleItemInput = { time: values.time.trim(), title: values.title.trim() };
  if (note) item.note = note;
  return item;
}

function toInput({ time, title, note }: ScheduleItem): ScheduleItemInput {
  return note ? { time, title, note } : { time, title };
}

/** `HH:mm` text sorts in time order; `sort` keeps the order of items with the same time. */
function byTime(items: ScheduleItemInput[]): ScheduleItemInput[] {
  return [...items].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
}

export function withItemAdded(
  schedule: readonly ScheduleItem[],
  item: ScheduleItemInput,
): ScheduleItemInput[] {
  return byTime([...schedule.map(toInput), item]);
}

/**
 * The item with this id changed. If it is gone (someone else saved the schedule meanwhile, which gives every
 * item a new id), the edited item is added instead, so what was typed is not lost.
 */
export function withItemReplaced(
  schedule: readonly ScheduleItem[],
  id: string,
  item: ScheduleItemInput,
): ScheduleItemInput[] {
  if (!schedule.some((current) => current.id === id)) return withItemAdded(schedule, item);
  return byTime(schedule.map((current) => (current.id === id ? item : toInput(current))));
}

export function withItemRemoved(
  schedule: readonly ScheduleItem[],
  id: string,
): ScheduleItemInput[] {
  return schedule.filter((current) => current.id !== id).map(toInput);
}

// The add and edit event form (plan events.md 2.3): its values (all text, as typed), the request for a create,
// and for an edit only the fields that changed (database document 8), with `null` for an emptied optional field.
// Pure functions, tested in eventForm.test.ts.
import { EVENT, WEDDING, type Event, type EventInput, type UpdateEventInput } from '@mmm/shared';

export interface EventFormValues {
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  venueName: string;
  address: string;
  mapLink: string;
  description: string;
  dressCode: string;
}

export type EventField = keyof EventFormValues;

const REQUIRED = ['name', 'date', 'startTime'] as const;
const OPTIONAL = [
  'endTime',
  'venueName',
  'address',
  'mapLink',
  'description',
  'dressCode',
] as const;

export const EVENT_FIELDS: readonly EventField[] = [...REQUIRED, ...OPTIONAL];

export const EMPTY_EVENT_VALUES: EventFormValues = {
  name: '',
  date: '',
  startTime: '',
  endTime: '',
  venueName: '',
  address: '',
  mapLink: '',
  description: '',
  dressCode: '',
};

/** A stored event as form values (missing optional fields are empty text). */
export function eventToValues(event: Event): EventFormValues {
  return {
    name: event.name,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime ?? '',
    venueName: event.venueName ?? '',
    address: event.address ?? '',
    mapLink: event.mapLink ?? '',
    description: event.description ?? '',
    dressCode: event.dressCode ?? '',
  };
}

/**
 * The values without blank fields, for the shared schema. An empty required field gives the same "Enter ..."
 * message as a missing one, but only a missing one lets the schema also check the end time in the same pass,
 * so every message of the "Field errors" frame shows after one Save.
 */
export function withoutBlanks(values: EventFormValues): Partial<EventFormValues> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value.trim() !== ''),
  ) as Partial<EventFormValues>;
}

/** The create request: text trimmed, empty optional fields left out. */
export function toEventInput(values: EventFormValues): EventInput {
  const input: EventInput = {
    name: values.name.trim(),
    date: values.date.trim(),
    startTime: values.startTime.trim(),
  };
  for (const field of OPTIONAL) {
    const value = values[field].trim();
    if (value) input[field] = value;
  }
  return input;
}

/**
 * The update request: only the fields whose trimmed value differs from the stored one. An optional field that
 * was emptied is sent as `null`, which clears it. Nothing changed gives `{}`.
 */
export function changedFields(event: Event, values: EventFormValues): UpdateEventInput {
  const stored = eventToValues(event);
  const changes: UpdateEventInput = {};
  for (const field of REQUIRED) {
    const value = values[field].trim();
    if (value !== stored[field]) changes[field] = value;
  }
  for (const field of OPTIONAL) {
    const value = values[field].trim();
    if (value !== stored[field]) changes[field] = value === '' ? null : value;
  }
  return changes;
}

/** The numbers the validation messages mention, so they always match `shared/src/constants.ts`. */
export const EVENT_VALIDATION_VALUES = {
  eventNameMax: EVENT.nameMaxLength,
  venueMax: EVENT.venueNameMaxLength,
  addressMax: EVENT.addressMaxLength,
  descriptionMax: EVENT.descriptionMaxLength,
  dressCodeMax: EVENT.dressCodeMaxLength,
  firstYear: WEDDING.firstYear,
  lastYear: WEDDING.lastYear,
};

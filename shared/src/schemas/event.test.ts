// Unit tests for the event schemas (plan events.md section 8).
import { describe, expect, it } from 'vitest';
import { createEventSchema, putScheduleSchema, updateEventSchema } from './event.js';

const valid = { name: 'Haldi', date: '2027-02-25', startTime: '10:00' };

function issues(schema: { safeParse: (v: unknown) => unknown }, input: object) {
  const result = schema.safeParse(input) as
    | { success: true }
    | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } };
  return result.success
    ? []
    : result.error.issues.map((i) => `${i.path.map(String).join('.')}:${i.message}`);
}

describe('createEventSchema', () => {
  it('trims the name and accepts Hindi; refuses 61 characters', () => {
    expect(createEventSchema.parse({ ...valid, name: '  हल्दी ' }).name).toBe('हल्दी');
    expect(issues(createEventSchema, { ...valid, name: 'A'.repeat(61) })).toEqual([
      'name:validation.eventNameTooLong',
    ]);
  });

  it('refuses times that are not HH:mm', () => {
    expect(issues(createEventSchema, { ...valid, startTime: '24:00' })).toEqual([
      'startTime:validation.timeInvalid',
    ]);
    expect(issues(createEventSchema, { ...valid, startTime: '7pm' })).toEqual([
      'startTime:validation.timeInvalid',
    ]);
  });

  it('puts an end time before the start on endTime, together with the other field messages', () => {
    expect(issues(createEventSchema, { ...valid, startTime: '20:00', endTime: '18:00' })).toEqual([
      'endTime:validation.endTimeBeforeStart',
    ]);
    expect(issues(createEventSchema, { startTime: '20:00', endTime: '20:00' })).toEqual([
      'name:validation.eventNameRequired',
      'date:validation.eventDateRequired',
      'endTime:validation.endTimeBeforeStart',
    ]);
  });

  it('accepts only full web addresses as a map link', () => {
    expect(issues(createEventSchema, { ...valid, mapLink: 'maps.google/patna' })).toEqual([
      'mapLink:validation.mapLinkInvalid',
    ]);
    expect(
      createEventSchema.parse({ ...valid, mapLink: 'https://maps.app.goo.gl/x' }).mapLink,
    ).toBe('https://maps.app.goo.gl/x');
  });

  it('treats null and empty text as "not set", and removes unknown fields', () => {
    const parsed = createEventSchema.parse({
      ...valid,
      venueName: null,
      address: '  ',
      endTime: '',
      needsDetails: true,
      templateKey: 'mithila.v2.haldiMehndi',
      weddingId: '65f1a2b3c4d5e6f708192a3b',
    });
    expect(parsed).toEqual(valid);
  });

  it('refuses 31 schedule items', () => {
    const items = Array.from({ length: 31 }, () => ({ time: '10:00', title: 'Item' }));
    expect(issues(putScheduleSchema, { items })).toEqual(['items:validation.scheduleTooMany']);
  });
});

describe('updateEventSchema', () => {
  it('keeps null (and empty text) as "clear", and leaves missing fields out', () => {
    expect(updateEventSchema.parse({ venueName: null, address: '', endTime: null })).toEqual({
      venueName: null,
      address: null,
      endTime: null,
    });
  });

  it('refuses null for a required field', () => {
    expect(issues(updateEventSchema, { name: null })).toEqual([
      'name:validation.eventNameRequired',
    ]);
  });
});

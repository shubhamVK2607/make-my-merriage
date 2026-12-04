// The event form helpers (plan events.md section 8): the create request and the changed-fields diff.
import type { Event } from '@mmm/shared';
import { describe, expect, it } from 'vitest';
import { changedFields, EMPTY_EVENT_VALUES, eventToValues, toEventInput } from './eventForm';

const haldi: Event = {
  id: 'e1',
  name: 'Haldi',
  date: '2027-02-25',
  startTime: '10:00',
  endTime: '13:00',
  venueName: 'Courtyard',
  address: 'Boring Road, Patna',
  needsDetails: false,
  schedule: [],
  counts: { invitedFamilies: 0, yes: 0, no: 0, pending: 0, peopleConfirmed: 0 },
  createdAt: '2026-12-05T10:00:00.000Z',
  updatedAt: '2026-12-05T10:00:00.000Z',
};

describe('toEventInput', () => {
  it('trims the text and leaves out empty optional fields', () => {
    expect(
      toEventInput({
        ...EMPTY_EVENT_VALUES,
        name: '  Sangeet Night ',
        date: '2027-02-26',
        startTime: '19:00',
        endTime: '23:00',
        venueName: ' Maurya Hotel ',
        description: '   ',
      }),
    ).toEqual({
      name: 'Sangeet Night',
      date: '2027-02-26',
      startTime: '19:00',
      endTime: '23:00',
      venueName: 'Maurya Hotel',
    });
  });
});

describe('changedFields', () => {
  it('gives nothing when nothing changed', () => {
    expect(changedFields(haldi, eventToValues(haldi))).toEqual({});
  });

  it('sends only what changed, and null for an emptied optional field', () => {
    const values = {
      ...eventToValues(haldi),
      name: 'Haldi Ceremony',
      venueName: '',
      dressCode: 'Yellow',
      address: ' Boring Road, Patna ',
    };
    expect(changedFields(haldi, values)).toEqual({
      name: 'Haldi Ceremony',
      venueName: null,
      dressCode: 'Yellow',
    });
  });
});

import { describe, expect, it } from 'vitest';
import { ConfirmationType } from '../types';
import { confirmationOptions } from './confirmation';

describe('confirmationOptions', () => {
  it('offers the four answers of spec §3.3 in reading order', () => {
    expect(confirmationOptions.map((option) => [option.type, option.key])).toEqual([
      [ConfirmationType.Experiencing, 'experiencing'],
      [ConfirmationType.Ongoing, 'ongoing'],
      [ConfirmationType.Resolved, 'resolved'],
      [ConfirmationType.NotExperienced, 'notExperienced'],
    ]);
  });

  it('marks only "me too" and "still there" as supporting the signal', () => {
    expect(confirmationOptions.filter((option) => option.supports).map((option) => option.type)).toEqual([
      ConfirmationType.Experiencing,
      ConfirmationType.Ongoing,
    ]);
  });
});

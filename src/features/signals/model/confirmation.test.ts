import { describe, expect, it } from 'vitest';
import { ConfirmationType } from '../types';
import { answersFor, confirmationOptions } from './confirmation';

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

describe('answersFor', () => {
  it('offers every answer to someone without a report in the signal', () => {
    expect(answersFor(false).map((option) => option.type)).toEqual([
      ConfirmationType.Experiencing,
      ConfirmationType.Ongoing,
      ConfirmationType.Resolved,
      ConfirmationType.NotExperienced,
    ]);
  });

  it('offers only "resolved" to someone whose report is in the signal', () => {
    expect(answersFor(true).map((option) => option.type)).toEqual([ConfirmationType.Resolved]);
  });
});

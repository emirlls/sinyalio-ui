import { ConfirmationType } from '../types';

export type ConfirmationKey = 'experiencing' | 'ongoing' | 'resolved' | 'notExperienced';

/** The answers in reading order; label keys under `signals.participation.answers`. */
export const confirmationOptions: { type: ConfirmationType; key: ConfirmationKey; supports: boolean }[] = [
  { type: ConfirmationType.Experiencing, key: 'experiencing', supports: true },
  { type: ConfirmationType.Ongoing, key: 'ongoing', supports: true },
  { type: ConfirmationType.Resolved, key: 'resolved', supports: false },
  { type: ConfirmationType.NotExperienced, key: 'notExperienced', supports: false },
];

/**
 * The answers a person may give. Someone whose own report is in the signal already counts as affected, so the API
 * only lets them say it is resolved.
 */
export const answersFor = (isReporter: boolean) =>
  isReporter
    ? confirmationOptions.filter((option) => option.type === ConfirmationType.Resolved)
    : confirmationOptions;

export const confirmationKey = (type: ConfirmationType) =>
  confirmationOptions.find((option) => option.type === type)!.key;

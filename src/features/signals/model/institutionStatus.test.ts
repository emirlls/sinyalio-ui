import { describe, expect, it } from 'vitest';
import { InstitutionStatus } from '../types';
import { institutionStatusView, recordableInstitutionStatuses } from './institutionStatus';

describe('institutionStatusView', () => {
  it('names every status', () => {
    expect(Object.values(InstitutionStatus).map((s) => institutionStatusView(s).key)).toEqual([
      'none',
      'acknowledged',
      'inProgress',
      'resolved',
    ]);
  });

  it('does not offer "none" as something to record', () => {
    expect(recordableInstitutionStatuses).not.toContain(InstitutionStatus.None);
  });
});

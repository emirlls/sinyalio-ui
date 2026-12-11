import { describe, expect, it } from 'vitest';
import { screeningReasons } from './screeningReasons';

describe('screeningReasons', () => {
  it('lists each reason set in the flags, in a fixed order', () => {
    expect(screeningReasons(1 | 16)).toEqual(['personalData', 'flagged']);
    expect(screeningReasons(2 | 4 | 8)).toEqual(['abusiveLanguage', 'burst', 'probation']);
  });

  it('gives no reasons for a report published at once', () => {
    expect(screeningReasons(0)).toEqual([]);
  });
});

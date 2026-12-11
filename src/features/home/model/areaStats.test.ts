import { describe, expect, it } from 'vitest';
import { resolvedShare } from './areaStats';

describe('resolvedShare', () => {
  it('is the resolved part of all signals', () => {
    expect(resolvedShare({ total: 8, resolved: 2 })).toBe(0.25);
  });

  it('is nothing for an area without signals', () => {
    expect(resolvedShare({ total: 0, resolved: 0 })).toBe(0);
  });
});

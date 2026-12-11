import { describe, expect, it } from 'vitest';
import { trend } from './trend';

describe('trend', () => {
  it('goes up by the rounded percentage of the previous period', () => {
    expect(trend(15, 10)).toEqual({ direction: 'up', percent: 50 });
  });

  it('goes down', () => {
    expect(trend(5, 20)).toEqual({ direction: 'down', percent: -75 });
  });

  it('is flat when nothing changed', () => {
    expect(trend(7, 7)).toEqual({ direction: 'flat', percent: 0 });
  });

  it('has no percentage after an empty previous period', () => {
    expect(trend(3, 0)).toEqual({ direction: 'up', percent: null });
    expect(trend(0, 0)).toEqual({ direction: 'flat', percent: null });
  });
});

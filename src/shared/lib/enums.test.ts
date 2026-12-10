import { describe, expect, it } from 'vitest';
import { enumName, enumValues } from './enums';

const Stage = { Draft: 0, Submitted: 1, Closed: 2 } as const;
type Stage = (typeof Stage)[keyof typeof Stage];

describe('enum helpers', () => {
  it('names a value', () => {
    expect(enumName(Stage, Stage.Submitted)).toBe('Submitted');
  });

  it('lists values in declaration order', () => {
    expect(enumValues(Stage)).toEqual([0, 1, 2]);
  });

  it('rejects unknown values', () => {
    expect(() => enumName(Stage, 99 as Stage)).toThrow();
  });
});

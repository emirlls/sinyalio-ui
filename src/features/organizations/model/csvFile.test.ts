import { describe, expect, it } from 'vitest';
import { signalsCsvName, withByteOrderMark } from './csvFile';

describe('withByteOrderMark', () => {
  it('adds the mark once', () => {
    expect(withByteOrderMark('a,b')).toBe('\uFEFFa,b');
    expect(withByteOrderMark(withByteOrderMark('a,b'))).toBe('\uFEFFa,b');
  });
});

describe('signalsCsvName', () => {
  it('uses the local day', () => {
    expect(signalsCsvName(new Date(2026, 11, 11, 0, 30))).toBe('sinyalio-sinyaller-2026-12-11.csv');
  });
});

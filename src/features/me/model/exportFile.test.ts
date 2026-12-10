import { describe, expect, it } from 'vitest';
import { exportFileName } from './exportFile';

describe('exportFileName', () => {
  it('names the copy after the local day it was taken', () => {
    expect(exportFileName(new Date(2026, 11, 11, 0, 30))).toBe('sinyalio-verilerim-2026-12-11.json');
    expect(exportFileName(new Date(2026, 0, 5, 23, 59))).toBe('sinyalio-verilerim-2026-01-05.json');
  });
});

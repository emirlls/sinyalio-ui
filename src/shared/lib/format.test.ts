import { describe, expect, it } from 'vitest';
import { formatFileSize, formatRange, formatRatio, splitList } from './format';

describe('format', () => {
  it('formats file sizes', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2 KB');
    expect(formatFileSize(3 * 1024 * 1024)).toBe('3.0 MB');
  });

  it('formats ratios as percentages', () => {
    expect(formatRatio(0.456)).toBe('%46');
    expect(formatRatio(null)).toBe('–');
  });

  it('formats open and closed ranges', () => {
    expect(formatRange(3, 5)).toBe('3–5');
    expect(formatRange(2, null)).toBe('2+');
    expect(formatRange(null, null)).toBeNull();
  });

  it('splits lists without duplicates or blanks', () => {
    expect(splitList('React, TypeScript,\nReact, ')).toEqual(['React', 'TypeScript']);
  });
});

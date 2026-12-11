import { describe, expect, it } from 'vitest';
import { shortAreaPath } from './shortAreaPath';

describe('shortAreaPath', () => {
  it('keeps the district and city of a neighbourhood', () => {
    expect(shortAreaPath('Hacı Ali Bey Mahallesi, Tepebaşı, Eskişehir')).toBe('Tepebaşı, Eskişehir');
  });

  it('leaves a district or city path as it is', () => {
    expect(shortAreaPath('Tepebaşı, Eskişehir')).toBe('Tepebaşı, Eskişehir');
    expect(shortAreaPath('Eskişehir')).toBe('Eskişehir');
  });
});

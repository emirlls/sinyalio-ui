import { describe, expect, it } from 'vitest';
import { matchesWord } from './confirmWord';

describe('matchesWord', () => {
  it('accepts the word in any case, using the language’s own letters', () => {
    expect(matchesWord(' sil ', 'SİL', 'tr')).toBe(true);
    expect(matchesWord('Sil', 'SİL', 'tr')).toBe(true);
    expect(matchesWord('delete', 'DELETE', 'en')).toBe(true);
  });

  it('refuses anything else', () => {
    expect(matchesWord('si', 'SİL', 'tr')).toBe(false);
    expect(matchesWord('', 'SİL', 'tr')).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { failureReason } from './failureReason';

const texts = { 'Sinyalio:Media:003': 'Fotoğraf işlenemedi.' };
const byCode = (code: string) => `Hata kodu: ${code}.`;

describe('failureReason', () => {
  it('uses the server text of a known code', () => {
    expect(failureReason('Sinyalio:Media:003', texts, byCode)).toBe(
      'Fotoğraf işlenemedi.',
    );
  });

  it('falls back to the code while the texts are loading or when the code has no text', () => {
    expect(failureReason('Sinyalio:Media:003', undefined, byCode)).toBe(
      'Hata kodu: Sinyalio:Media:003.',
    );
    expect(failureReason('Sinyalio:Unknown:001', texts, byCode)).toBe(
      'Hata kodu: Sinyalio:Unknown:001.',
    );
  });

  it('says the code is unknown when there is none', () => {
    expect(failureReason(null, texts, byCode)).toBe('Hata kodu: –.');
  });
});

import { afterEach, describe, expect, it } from 'vitest';
import { storageKeys } from '@/shared/lib/storage';
import { readPreferredCity, resolvePreferredCity, savePreferredCity } from './preferredCity';

describe('preferredCity', () => {
  afterEach(() => window.localStorage.clear());

  it('reads back the city that was saved', () => {
    savePreferredCity({ id: '3fa85f64-5717-4562-b3fc-2c963f66afa6', name: 'Eskişehir' });

    expect(readPreferredCity()).toEqual({ id: '3fa85f64-5717-4562-b3fc-2c963f66afa6', name: 'Eskişehir' });
  });

  it('forgets the city when it is cleared', () => {
    savePreferredCity({ id: '3fa85f64-5717-4562-b3fc-2c963f66afa6', name: 'Eskişehir' });
    savePreferredCity(null);

    expect(readPreferredCity()).toBeNull();
  });

  it.each([
    ['not json', '{'],
    ['a bare string', '"Eskişehir"'],
    ['a missing name', '{"id":"3fa85f64-5717-4562-b3fc-2c963f66afa6"}'],
    ['an id that is not a guid', '{"id":"42","name":"Eskişehir"}'],
  ])('ignores a stored value with %s', (_, stored) => {
    window.localStorage.setItem(storageKeys.preferredCity, stored);

    expect(readPreferredCity()).toBeNull();
  });

  describe('resolvePreferredCity', () => {
    const browser = { id: '3fa85f64-5717-4562-b3fc-2c963f66afa6', name: 'Eskişehir' };

    it('prefers the city kept on the account', () => {
      const account = { cityId: '0b1c2d3e-0000-4000-8000-000000000001', cityName: 'Ankara' };

      expect(resolvePreferredCity(account, browser)).toEqual({ id: account.cityId, name: 'Ankara' });
    });

    it('falls back to the browser choice when the account city is cleared', () => {
      expect(resolvePreferredCity({ cityId: null, cityName: null }, browser)).toEqual(browser);
    });

    it('uses the browser choice while signed out or before the profile arrives', () => {
      expect(resolvePreferredCity(undefined, browser)).toEqual(browser);
      expect(resolvePreferredCity(undefined, null)).toBeNull();
    });
  });
});

import { describe, expect, it } from 'vitest';
import { displayName } from './displayName';

describe('displayName', () => {
  it('joins the name and surname', () => {
    expect(displayName({ name: 'Emir', surname: 'Leylek', userName: 'emir' })).toBe('Emir Leylek');
  });

  it('falls back to the user name when no name was given', () => {
    expect(displayName({ name: null, surname: ' ', userName: 'emir' })).toBe('emir');
  });
});

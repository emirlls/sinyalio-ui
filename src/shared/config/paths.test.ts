import { describe, expect, it } from 'vitest';
import { loginWithReturn, paths, safeReturnUrl } from './paths';

describe('return urls', () => {
  it('keeps in-app paths', () => {
    expect(safeReturnUrl('/account?tab=password')).toBe('/account?tab=password');
  });

  it('rejects anything that could leave the app (open redirect)', () => {
    expect(safeReturnUrl('https://evil.example')).toBe('/');
    expect(safeReturnUrl('//evil.example')).toBe('/');
    expect(safeReturnUrl('/\\evil.example')).toBe('/');
    expect(safeReturnUrl('\\evil.example')).toBe('/');
    expect(safeReturnUrl('/\t/evil.example')).toBe('/');
    expect(safeReturnUrl('evil.example')).toBe('/');
    expect(safeReturnUrl('')).toBe('/');
    expect(safeReturnUrl(null)).toBe('/');
  });

  it('builds login and register links with the encoded target', () => {
    expect(loginWithReturn('/account?tab=password')).toBe('/login?returnUrl=%2Faccount%3Ftab%3Dpassword');
    expect(loginWithReturn('/account', 'register')).toBe('/register?returnUrl=%2Faccount');
  });
});

describe('paths', () => {
  it('match the router', () => {
    expect(paths.home).toBe('/');
    expect(paths.confirmEmail).toBe('/confirm-email');
    expect(paths.resetPassword).toBe('/reset-password');
  });
});

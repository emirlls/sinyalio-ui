import { describe, expect, it } from 'vitest';
import { isNavActive } from './navActive';

const myReports = { to: '/reports', end: true, activeFor: /^\/reports\/(?!new$)[^/]+/ };
const explore = { to: '/explore', activeFor: /^\/signals\// };
const home = { to: '/', end: true };

describe('isNavActive', () => {
  it('lights an entry on its own page', () => {
    expect(isNavActive(myReports, '/reports')).toBe(true);
    expect(isNavActive(home, '/')).toBe(true);
  });

  it('lights "my reports" on a report and its edit page, but not on the new-report page', () => {
    expect(isNavActive(myReports, '/reports/3fa85f64')).toBe(true);
    expect(isNavActive(myReports, '/reports/3fa85f64/edit')).toBe(true);
    expect(isNavActive(myReports, '/reports/new')).toBe(false);
  });

  it('lights "explore" on a signal page', () => {
    expect(isNavActive(explore, '/signals/3fa85f64')).toBe(true);
  });

  it('lights an entry without `end` on its sub-pages only', () => {
    expect(isNavActive({ to: '/moderation' }, '/moderation/reports/1')).toBe(true);
    expect(isNavActive({ to: '/moderation' }, '/moderationx')).toBe(false);
    expect(isNavActive(home, '/explore')).toBe(false);
  });
});

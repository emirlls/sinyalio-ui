import { describe, expect, it } from 'vitest';
import { startPointFrom } from './startPoint';

describe('startPointFrom', () => {
  it('reads the latitude and longitude a "report here" link carries', () => {
    expect(startPointFrom(new URLSearchParams('lat=39.776&lng=30.52'))).toEqual({
      latitude: 39.776,
      longitude: 30.52,
    });
  });

  it.each([
    ['nothing', ''],
    ['only one coordinate', 'lat=39.7'],
    ['text', 'lat=abc&lng=30'],
    ['a latitude off the globe', 'lat=91&lng=30'],
    ['a longitude off the globe', 'lat=39&lng=-181'],
  ])('ignores %s', (_, query) => {
    expect(startPointFrom(new URLSearchParams(query))).toBeNull();
  });
});

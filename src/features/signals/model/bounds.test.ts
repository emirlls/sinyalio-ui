import { describe, expect, it } from 'vitest';
import { areaBounds, boundsToQuery } from './bounds';

describe('boundsToQuery', () => {
  it('rounds outward to three decimals so small pans ask the same question', () => {
    expect(boundsToQuery({ west: 30.51234, south: 39.77777, east: 30.60001, north: 39.80009 })).toEqual({
      minLongitude: 30.512,
      minLatitude: 39.777,
      maxLongitude: 30.601,
      maxLatitude: 39.801,
    });
  });

  it('keeps a box that crosses the edge of the world inside it', () => {
    expect(boundsToQuery({ west: -200, south: -95, east: 190, north: 91 })).toEqual({
      minLongitude: -180,
      minLatitude: -90,
      maxLongitude: 180,
      maxLatitude: 90,
    });
  });
});

describe('areaBounds', () => {
  it('asks for the whole box an area spans, not a box around its centre', () => {
    expect(areaBounds({ bounds: { west: 29.99, south: 39.03, east: 32.01, north: 40.19 } })).toEqual({
      minLongitude: 29.99,
      minLatitude: 39.03,
      maxLongitude: 32.01,
      maxLatitude: 40.19,
    });
  });

  it('has nothing to ask for an area without a boundary', () => {
    expect(areaBounds({ bounds: null })).toBeNull();
  });
});

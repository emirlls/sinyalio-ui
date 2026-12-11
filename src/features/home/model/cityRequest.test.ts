import { describe, expect, it } from 'vitest';
import { MAX_MAP_RESULTS } from '@/features/signals/types';
import { citySignalsRequest } from './cityRequest';

describe('citySignalsRequest', () => {
  it('lists the signals inside the city, not inside its bounding box', () => {
    expect(citySignalsRequest('city-1')).toEqual({
      areaId: 'city-1',
      skipCount: 0,
      maxResultCount: MAX_MAP_RESULTS,
    });
  });

  it('lists the whole country without a city', () => {
    expect(citySignalsRequest(null)).toEqual({ skipCount: 0, maxResultCount: MAX_MAP_RESULTS });
  });
});

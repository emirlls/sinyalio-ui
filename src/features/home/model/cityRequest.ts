import type { SignalListRequest } from '@/features/signals/api';
import { MAX_MAP_RESULTS } from '@/features/signals/types';

/** The "My city" list: signals filed under the city's areas (a bounding box would take in its neighbours' too). */
export const citySignalsRequest = (cityId: string | null): SignalListRequest => ({
  ...(cityId ? { areaId: cityId } : {}),
  skipCount: 0,
  maxResultCount: MAX_MAP_RESULTS,
});

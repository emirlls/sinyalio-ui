import type { Area } from '@/features/areas/types';
import type { BoundsQuery } from '../types';

const STEP = 1000;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
const down = (value: number, limit: number) => clamp(Math.floor(value * STEP) / STEP, limit);
const up = (value: number, limit: number) => clamp(Math.ceil(value * STEP) / STEP, limit);

/**
 * The map's visible box as the API's query, rounded outward to three decimals (~100 m): a small pan asks the same
 * question, so the cached answer is reused. Clamped to the world, which a zoomed-out map can exceed.
 */
export const boundsToQuery = (bounds: {
  west: number;
  south: number;
  east: number;
  north: number;
}): BoundsQuery => ({
  minLongitude: down(bounds.west, 180),
  minLatitude: down(bounds.south, 90),
  maxLongitude: up(bounds.east, 180),
  maxLatitude: up(bounds.north, 90),
});

/** The list's question for an area (a chosen city): all of its box, or nothing when it has no boundary. */
export const areaBounds = (area: Pick<Area, 'bounds'>): BoundsQuery | null =>
  area.bounds ? boundsToQuery(area.bounds) : null;

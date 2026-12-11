/** Level of an administrative area (Sinyalio.Enums.AreaType). */
export const AreaType = {
  Country: 0,
  City: 1,
  District: 2,
  Neighborhood: 3,
} as const;
export type AreaType = (typeof AreaType)[keyof typeof AreaType];

/** The box an area's boundary spans, in degrees. */
export interface AreaBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

export interface Area {
  id: string;
  parentId: string | null;
  /** The province the area lies in (itself for a province). */
  cityId: string | null;
  type: AreaType;
  name: string;
  /** The name with its parents, e.g. "Moda Mahallesi, Kadıköy, İstanbul". */
  displayPath: string;
  /** A point inside the area, where a map centres on it; null for an area without one. */
  latitude: number | null;
  longitude: number | null;
  /** The box the boundary spans; a province's centre can be far from its city, so maps show an area by this. */
  bounds: AreaBounds | null;
}

/** The areas a point lies in; a level is null outside every area of it. */
export interface AreaResolution {
  city: Area | null;
  district: Area | null;
  neighborhood: Area | null;
}

/** Shortest search text the API accepts (AreaConstants.SearchTextMinLength). */
export const AREA_SEARCH_MIN_LENGTH = 2;

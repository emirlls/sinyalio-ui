/** Level of an administrative area (Sinyalio.Enums.AreaType). */
export const AreaType = {
  Country: 0,
  City: 1,
  District: 2,
  Neighborhood: 3,
} as const;
export type AreaType = (typeof AreaType)[keyof typeof AreaType];

export interface Area {
  id: string;
  parentId: string | null;
  type: AreaType;
  name: string;
  /** The name with its parents, e.g. "Moda Mahallesi, Kadıköy, İstanbul". */
  displayPath: string;
}

/** The areas a point lies in; a level is null outside every area of it. */
export interface AreaResolution {
  city: Area | null;
  district: Area | null;
  neighborhood: Area | null;
}

/** Shortest search text the API accepts (AreaConstants.SearchTextMinLength). */
export const AREA_SEARCH_MIN_LENGTH = 2;

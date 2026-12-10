/**
 * OpenFreeMap's hosted vector style (OpenStreetMap data, free, no key). Its attribution (OpenFreeMap, OpenMapTiles,
 * OpenStreetMap contributors) is part of the style and shown by the map's attribution control.
 */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

/** Türkiye, for a map that has nothing to show yet. */
export const DEFAULT_MAP_VIEW = { center: [35.2, 39.0] as [number, number], zoom: 5 };

/** Close enough to see the street of a chosen point. */
export const STREET_ZOOM = 16;

/** Zoom used when the map centres on a chosen area, by how large the area is. */
export const AREA_ZOOM = { city: 10, district: 12.5, neighborhood: 14.5 } as const;

/** The theme's primary colour for markers; MapLibre writes it into SVG attributes, which cannot read CSS variables. */
export const markerColor = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#2743d6';

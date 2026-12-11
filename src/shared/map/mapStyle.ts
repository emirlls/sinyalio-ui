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

/**
 * A theme colour by its CSS variable. MapLibre writes colours into SVG attributes and WebGL paint, neither of which can
 * read CSS variables, so they are resolved when the map is drawn.
 */
export const themeColor = (variable: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || fallback;

/** The theme's primary colour for markers. */
export const markerColor = () => themeColor('--primary', '#2743d6');

/** Fonts the OpenFreeMap styles serve glyphs for. */
export const MAP_FONT_BOLD = ['Noto Sans Bold'];

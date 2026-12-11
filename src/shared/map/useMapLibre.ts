import maplibregl, { type Map as MapLibreMap, type MapOptions } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_MAP_VIEW, MAP_STYLE_URL } from './mapStyle';

/**
 * The container must get its size from width/height (e.g. `size-full`): maplibre-gl.css is unlayered and sets
 * `position: relative` on it, which beats Tailwind's layered `absolute inset-0`.
 *
 * Creates a MapLibre map in the returned container once and removes it on unmount. The map is returned after it is
 * created so effects can add markers and listeners to it. Options are read once: later changes go through the map.
 */
export function useMapLibre(options: Omit<MapOptions, 'container' | 'style'> = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const initialOptions = useRef(options);

  useEffect(() => {
    if (!containerRef.current) return;
    const instance = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE_URL,
      ...DEFAULT_MAP_VIEW,
      attributionControl: { compact: true },
      cooperativeGestures: true,
      ...initialOptions.current,
    });
    instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    setMap(instance);
    return () => {
      setMap(null);
      instance.remove();
    };
  }, []);

  return { containerRef, map };
}

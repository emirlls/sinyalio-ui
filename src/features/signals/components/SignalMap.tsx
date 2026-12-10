import type { FeatureCollection } from 'geojson';
import type { GeoJSONSource, Map as MapLibreMap, MapLayerMouseEvent } from 'maplibre-gl';
import { useEffect, useRef } from 'react';
import { cn } from '@/shared/lib/cn';
import { MAP_FONT_BOLD, themeColor } from '@/shared/map/mapStyle';
import { useMapLibre } from '@/shared/map/useMapLibre';
import { SignalStatus, type SignalSummary } from '../types';

const SOURCE = 'signals';
const CLUSTERS = 'signal-clusters';
const POINTS = 'signal-points';

export interface MapBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

interface SignalMapProps {
  signals: SignalSummary[];
  /** Show all of this box when it changes (a chosen city). */
  focus: MapBounds | null;
  onBoundsChange: (bounds: MapBounds) => void;
  onSelect: (id: string) => void;
  label: string;
  className?: string;
}

const toFeatures = (signals: SignalSummary[]): FeatureCollection => ({
  type: 'FeatureCollection',
  features: signals.map((signal) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [signal.longitude, signal.latitude] },
    properties: { id: signal.id, status: signal.status, reportCount: signal.reportCount },
  })),
});

/** Draws the signal layers once the style is ready; nearby signals gather into numbered clusters. */
function addLayers(map: MapLibreMap) {
  const primary = themeColor('--primary', '#2743d6');
  map.addSource(SOURCE, {
    type: 'geojson',
    data: toFeatures([]),
    cluster: true,
    clusterRadius: 48,
    clusterMaxZoom: 15,
  });
  map.addLayer({
    id: CLUSTERS,
    type: 'circle',
    source: SOURCE,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': primary,
      'circle-opacity': 0.88,
      'circle-radius': ['step', ['get', 'point_count'], 16, 10, 21, 50, 27],
      'circle-stroke-width': 3,
      'circle-stroke-color': '#ffffff',
    },
  });
  map.addLayer({
    id: 'signal-cluster-count',
    type: 'symbol',
    source: SOURCE,
    filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': MAP_FONT_BOLD, 'text-size': 12 },
    paint: { 'text-color': '#ffffff' },
  });
  map.addLayer({
    id: POINTS,
    type: 'circle',
    source: SOURCE,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': [
        'match',
        ['get', 'status'],
        SignalStatus.Active,
        themeColor('--danger', '#d33'),
        SignalStatus.Emerging,
        themeColor('--info', '#2b7bd6'),
        SignalStatus.Stabilizing,
        themeColor('--warning', '#c80'),
        SignalStatus.Resolved,
        themeColor('--success', '#2a9d5c'),
        primary,
      ],
      // Bigger with more reports, within reason.
      'circle-radius': ['interpolate', ['linear'], ['get', 'reportCount'], 1, 7, 10, 11, 50, 16],
      'circle-stroke-width': 2,
      'circle-stroke-color': '#ffffff',
    },
  });
}

const boundsOf = (map: MapLibreMap): MapBounds => {
  const bounds = map.getBounds();
  return {
    west: bounds.getWest(),
    south: bounds.getSouth(),
    east: bounds.getEast(),
    north: bounds.getNorth(),
  };
};

/** The explore map: clustered signal markers; reports the visible box as it moves and the signal clicked. */
export function SignalMap({ signals, focus, onBoundsChange, onSelect, label, className }: SignalMapProps) {
  const { containerRef, map } = useMapLibre();
  const ready = useRef(false);
  const latest = useRef({ signals, onBoundsChange, onSelect });
  useEffect(() => {
    latest.current = { signals, onBoundsChange, onSelect };
  });

  useEffect(() => {
    if (!map) return;
    const setup = () => {
      addLayers(map);
      ready.current = true;
      (map.getSource(SOURCE) as GeoJSONSource).setData(toFeatures(latest.current.signals));
      latest.current.onBoundsChange(boundsOf(map));
    };
    if (map.isStyleLoaded()) setup();
    else map.once('load', setup);

    const moved = () => latest.current.onBoundsChange(boundsOf(map));
    const clickCluster = async (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature || feature.geometry.type !== 'Point') return;
      const source = map.getSource(SOURCE) as GeoJSONSource;
      const zoom = await source.getClusterExpansionZoom(feature.properties.cluster_id as number);
      map.easeTo({ center: feature.geometry.coordinates as [number, number], zoom });
    };
    const clickPoint = (event: MapLayerMouseEvent) => {
      const id = event.features?.[0]?.properties.id as string | undefined;
      if (id) latest.current.onSelect(id);
    };
    const pointer = () => (map.getCanvas().style.cursor = 'pointer');
    const plain = () => (map.getCanvas().style.cursor = '');
    map.on('moveend', moved);
    map.on('click', CLUSTERS, clickCluster);
    map.on('click', POINTS, clickPoint);
    for (const layer of [CLUSTERS, POINTS]) {
      map.on('mouseenter', layer, pointer);
      map.on('mouseleave', layer, plain);
    }
    return () => {
      ready.current = false;
      map.off('load', setup);
      map.off('moveend', moved);
      map.off('click', CLUSTERS, clickCluster);
      map.off('click', POINTS, clickPoint);
      for (const layer of [CLUSTERS, POINTS]) {
        map.off('mouseenter', layer, pointer);
        map.off('mouseleave', layer, plain);
      }
    };
  }, [map]);

  useEffect(() => {
    if (map && ready.current) (map.getSource(SOURCE) as GeoJSONSource).setData(toFeatures(signals));
  }, [map, signals]);

  useEffect(() => {
    if (map && focus)
      map.fitBounds(
        [
          [focus.west, focus.south],
          [focus.east, focus.north],
        ],
        { padding: 24 },
      );
  }, [map, focus]);

  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-border', className)}>
      <div ref={containerRef} className="size-full" role="region" aria-label={label} />
    </div>
  );
}

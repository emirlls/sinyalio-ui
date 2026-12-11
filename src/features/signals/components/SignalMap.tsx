import type { FeatureCollection } from 'geojson';
import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  GeoJSONSource,
  Map as MapLibreMap,
  MapLayerMouseEvent,
} from 'maplibre-gl';
import { useEffect, useRef } from 'react';
import { cn } from '@/shared/lib/cn';
import { MAP_FONT_BOLD, themeColor } from '@/shared/map/mapStyle';
import { useMapLibre } from '@/shared/map/useMapLibre';
import { SignalStatus, type SignalSummary } from '../types';

const SOURCE = 'signals';
/** Unclustered, so the heat weighs each signal rather than each cluster. */
const HEAT_SOURCE = 'signals-heat';
const CLUSTERS = 'signal-clusters';
const CLUSTER_COUNT = 'signal-cluster-count';
const POINTS = 'signal-points';
const HEAT = 'signal-heat';
const HEAT_POINTS = 'signal-heat-points';
/** Between these zooms the heat fades out and the single points fade in. */
const HEAT_FADE: [number, number] = [14, 15];

export type SignalMapMode = 'points' | 'heat';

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
  /** Markers and clusters, or a heat map of how many people a problem affects. */
  mode?: SignalMapMode;
  className?: string;
}

const toFeatures = (signals: SignalSummary[]): FeatureCollection => ({
  type: 'FeatureCollection',
  features: signals.map((signal) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [signal.longitude, signal.latitude] },
    properties: {
      id: signal.id,
      status: signal.status,
      reportCount: signal.reportCount,
      contributorCount: signal.contributorCount,
    },
  })),
});

/** A signal's marker: coloured by status, bigger with more reports, within reason. */
const pointPaint = (primary: string): CircleLayerSpecification['paint'] => ({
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
  'circle-radius': ['interpolate', ['linear'], ['get', 'reportCount'], 1, 7, 10, 11, 50, 16],
  'circle-stroke-width': 2,
  'circle-stroke-color': '#ffffff',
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
  map.addSource(HEAT_SOURCE, { type: 'geojson', data: toFeatures([]) });
  map.addLayer({
    id: HEAT,
    type: 'heatmap',
    source: HEAT_SOURCE,
    layout: { visibility: 'none' },
    paint: {
      // A signal weighs by the people it affects, capped at ten.
      'heatmap-weight': ['/', ['min', ['get', 'contributorCount'], 10], 10],
      // Few signals must still show: intensity and radius are generous, and colour starts at a low density.
      'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 5, 1.5, HEAT_FADE[1], 4],
      'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 5, 20, HEAT_FADE[1], 40],
      'heatmap-color': [
        'interpolate',
        ['linear'],
        ['heatmap-density'],
        0,
        'rgba(0,0,0,0)',
        0.05,
        themeColor('--info', '#2b7bd6'),
        0.4,
        themeColor('--warning', '#c80'),
        0.8,
        themeColor('--danger', '#d33'),
      ],
      'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], HEAT_FADE[0], 0.85, HEAT_FADE[1], 0],
    },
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
    id: CLUSTER_COUNT,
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
    paint: pointPaint(primary),
  });
  const fadeIn: ExpressionSpecification = [
    'interpolate',
    ['linear'],
    ['zoom'],
    HEAT_FADE[0],
    0,
    HEAT_FADE[1],
    1,
  ];
  map.addLayer({
    id: HEAT_POINTS,
    type: 'circle',
    source: HEAT_SOURCE,
    layout: { visibility: 'none' },
    paint: { ...pointPaint(primary), 'circle-opacity': fadeIn, 'circle-stroke-opacity': fadeIn },
  });
}

const POINT_LAYERS = [CLUSTERS, CLUSTER_COUNT, POINTS];
const HEAT_LAYERS = [HEAT, HEAT_POINTS];

/** Heat replaces the clusters; its own points appear only as the heat fades out. */
function applyMode(map: MapLibreMap, mode: SignalMapMode) {
  const heat = mode === 'heat';
  POINT_LAYERS.forEach((layer) => map.setLayoutProperty(layer, 'visibility', heat ? 'none' : 'visible'));
  HEAT_LAYERS.forEach((layer) => map.setLayoutProperty(layer, 'visibility', heat ? 'visible' : 'none'));
}

const setData = (map: MapLibreMap, signals: SignalSummary[]) => {
  const features = toFeatures(signals);
  (map.getSource(SOURCE) as GeoJSONSource).setData(features);
  (map.getSource(HEAT_SOURCE) as GeoJSONSource).setData(features);
};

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
export function SignalMap({
  signals,
  focus,
  onBoundsChange,
  onSelect,
  label,
  mode = 'points',
  className,
}: SignalMapProps) {
  const { containerRef, map } = useMapLibre();
  const ready = useRef(false);
  const latest = useRef({ signals, onBoundsChange, onSelect, mode });
  useEffect(() => {
    latest.current = { signals, onBoundsChange, onSelect, mode };
  });

  useEffect(() => {
    if (!map) return;
    const setup = () => {
      addLayers(map);
      ready.current = true;
      setData(map, latest.current.signals);
      applyMode(map, latest.current.mode);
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
    map.on('click', HEAT_POINTS, clickPoint);
    for (const layer of [CLUSTERS, POINTS, HEAT_POINTS]) {
      map.on('mouseenter', layer, pointer);
      map.on('mouseleave', layer, plain);
    }
    return () => {
      ready.current = false;
      map.off('load', setup);
      map.off('moveend', moved);
      map.off('click', CLUSTERS, clickCluster);
      map.off('click', POINTS, clickPoint);
      map.off('click', HEAT_POINTS, clickPoint);
      for (const layer of [CLUSTERS, POINTS, HEAT_POINTS]) {
        map.off('mouseenter', layer, pointer);
        map.off('mouseleave', layer, plain);
      }
    };
  }, [map]);

  useEffect(() => {
    if (map && ready.current) setData(map, signals);
  }, [map, signals]);

  useEffect(() => {
    if (map && ready.current) applyMode(map, mode);
  }, [map, mode]);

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

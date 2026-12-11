import maplibregl from 'maplibre-gl';
import { useEffect } from 'react';
import { cn } from '@/shared/lib/cn';
import { markerColor, STREET_ZOOM } from './mapStyle';
import type { MapPoint } from './LocationPicker';
import { useMapLibre } from './useMapLibre';

/** A map showing one point, for reading (detail pages). */
export function MapView({
  point,
  label,
  className,
}: {
  point: MapPoint;
  label?: string;
  className?: string;
}) {
  const { containerRef, map } = useMapLibre({ center: [point.longitude, point.latitude], zoom: STREET_ZOOM });

  useEffect(() => {
    if (!map) return;
    const marker = new maplibregl.Marker({ color: markerColor() })
      .setLngLat([point.longitude, point.latitude])
      .addTo(map);
    map.jumpTo({ center: [point.longitude, point.latitude] });
    return () => {
      marker.remove();
    };
  }, [map, point.latitude, point.longitude]);

  return (
    <div className={cn('relative h-64 overflow-hidden rounded-xl border border-border', className)}>
      <div ref={containerRef} className="size-full" role="img" aria-label={label} />
    </div>
  );
}

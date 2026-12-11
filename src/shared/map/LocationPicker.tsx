import maplibregl from 'maplibre-gl';
import { LocateFixed } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { markerColor, STREET_ZOOM } from './mapStyle';
import { useMapLibre } from './useMapLibre';

export interface MapPoint {
  latitude: number;
  longitude: number;
}

/** Where the map should look: a point and how close. A new object moves the map, the same one does not. */
export interface MapFocus extends MapPoint {
  zoom: number;
}

interface LocationPickerProps {
  value: MapPoint | null;
  onChange: (point: MapPoint) => void;
  focus?: MapFocus | null;
  invalid?: boolean;
  className?: string;
}

/**
 * Picks a point on the map: a click places the pin, the pin can be dragged, and "use my location" asks the browser
 * (only when pressed) for the device's position.
 */
export function LocationPicker({ value, onChange, focus, invalid, className }: LocationPickerProps) {
  const { t } = useTranslation();
  // Read once when the map is created: an existing report opens on its pin.
  const { containerRef, map } = useMapLibre(
    value ? { center: [value.longitude, value.latitude], zoom: STREET_ZOOM } : {},
  );
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // The pin follows the value; dragging it or clicking the map reports a new value.
  useEffect(() => {
    if (!map) return;
    const report = (lngLat: maplibregl.LngLat) =>
      onChangeRef.current({ latitude: round(lngLat.lat), longitude: round(lngLat.lng) });
    const onClick = (event: maplibregl.MapMouseEvent) => report(event.lngLat);
    map.on('click', onClick);
    return () => {
      map.off('click', onClick);
    };
  }, [map]);

  useEffect(() => {
    if (!map) return;
    if (!value) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    if (!markerRef.current) {
      const marker = new maplibregl.Marker({ draggable: true, color: markerColor() });
      marker.on('dragend', () => {
        const lngLat = marker.getLngLat();
        onChangeRef.current({ latitude: round(lngLat.lat), longitude: round(lngLat.lng) });
      });
      markerRef.current = marker.setLngLat([value.longitude, value.latitude]).addTo(map);
    } else {
      markerRef.current.setLngLat([value.longitude, value.latitude]);
    }
  }, [map, value]);

  useEffect(() => {
    if (map && focus) map.flyTo({ center: [focus.longitude, focus.latitude], zoom: focus.zoom });
  }, [map, focus]);

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocateError(t('map.locationUnavailable'));
      return;
    }
    setLocating(true);
    setLocateError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        const point = { latitude: round(coords.latitude), longitude: round(coords.longitude) };
        onChangeRef.current(point);
        map?.flyTo({ center: [point.longitude, point.latitude], zoom: STREET_ZOOM });
      },
      (error) => {
        setLocating(false);
        setLocateError(
          error.code === error.PERMISSION_DENIED ? t('map.locationDenied') : t('map.locationUnavailable'),
        );
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  };

  return (
    <div className="space-y-2">
      <div
        className={cn(
          'relative h-80 overflow-hidden rounded-xl border border-border sm:h-96',
          invalid && 'border-danger',
          className,
        )}
      >
        <div ref={containerRef} className="size-full" aria-label={t('map.pickerLabel')} />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="absolute bottom-3 left-3 shadow-card"
          loading={locating}
          onClick={useMyLocation}
        >
          {!locating && <LocateFixed />}
          {t('map.useMyLocation')}
        </Button>
      </div>
      <p className="text-xs text-muted">{locateError ?? t('map.pickerHint')}</p>
    </div>
  );
}

/** Six decimals are about 10 cm: more says nothing and only looks precise. */
const round = (value: number) => Math.round(value * 1e6) / 1e6;

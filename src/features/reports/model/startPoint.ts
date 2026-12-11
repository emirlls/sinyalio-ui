export interface StartPoint {
  latitude: number;
  longitude: number;
}

const coordinate = (raw: string | null, limit: number) => {
  if (raw === null || raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && Math.abs(value) <= limit ? value : null;
};

/** Where a new report's map starts when a link ("Report a problem here") names a point; null otherwise. */
export const startPointFrom = (params: URLSearchParams): StartPoint | null => {
  const latitude = coordinate(params.get('lat'), 90);
  const longitude = coordinate(params.get('lng'), 180);
  return latitude === null || longitude === null ? null : { latitude, longitude };
};

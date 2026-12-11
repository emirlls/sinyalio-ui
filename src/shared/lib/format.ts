/** File sizes from the API arrive in bytes. */
export const formatFileSize = (bytes: number | null | undefined) => {
  if (bytes == null) return '–';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** 0–1 ratios (coverage, confidence) as whole percentages. */
export const formatRatio = (value: number | null | undefined) =>
  value == null ? '–' : `%${Math.round(value * 100)}`;

/** Scores arrive as 0–100. */
export const formatScore = (value: number | null | undefined) =>
  value == null ? '–' : `${Math.round(value)}`;

/** "3–5 yıl" style ranges; either end may be missing. */
export const formatRange = (min: number | null | undefined, max: number | null | undefined) => {
  if (min != null && max != null) return min === max ? `${min}` : `${min}–${max}`;
  if (min != null) return `${min}+`;
  if (max != null) return `≤${max}`;
  return null;
};

/** Splits a comma or newline separated text into trimmed, unique items (skill lists). */
export const splitList = (value: string) =>
  Array.from(
    new Set(
      value
        .split(/[,\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );

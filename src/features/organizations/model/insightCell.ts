import type { InsightCell } from '../types';

/** How strongly a trend cell is shaded, 0–1, against the busiest cell; suppressed and empty cells are 0. */
export const cellShade = (cell: InsightCell, max: number) =>
  cell.suppressed || !cell.signalCount || max <= 0 ? 0 : cell.signalCount / max;

/** The busiest shown cell of the trend. */
export const busiestCell = (rows: InsightCell[][]) =>
  Math.max(0, ...rows.flat().map((c) => c.signalCount ?? 0));
